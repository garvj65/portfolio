---
title: Turn-taking kernel README
url: https://github.com/garvj65/turn-taking-kernel
---

# TurnKernel

A small, configurable turn-taking module for conversational AI. The planned MVP combines **Silero VAD**, **Faster-Whisper ASR/STT**, policy-based endpointing, interruption detection, and a normalized runtime evidence timeline.

## Current status

**Phase 1 complete:** repository scaffold, typed runtime contracts, three YAML policy presets, validation tests, and six issue specifications.

The audio, VAD, ASR, decision engine, and Streamlit demo are intentionally left for the next scoped phases.

## Core pipeline

```text
Audio
  -> normalization
  -> VAD speech segments
  -> ASR transcript
  -> turn-policy evaluation
  -> WAIT / RESPOND / BARGE_IN
  -> runtime events + metrics
```

## Quick start

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -e ".[dev]"
pytest
```

Load a policy:

```python
from turn_kernel import load_policy

policy = load_policy("configs/balanced.yaml")
print(policy.model_dump())
```

## Audio and VAD

FFmpeg must be installed and available on `PATH` for audio normalization. Inputs are limited to
WAV and MP3, and normalization writes mono 16 kHz signed 16-bit PCM WAV files.

```python
from turn_kernel import detect_speech, normalize_audio

audio = normalize_audio("samples/input.mp3", "outputs/audio")
vad = detect_speech(audio, run_id="demo-run")

print(vad.segments)
print(vad.events)
print(vad.processing_ms)
```

Silero VAD loads lazily only when `detect_speech` runs without an injected detector. Tests and
lightweight installs can mock or inject the detector boundary without downloading Torch or the
Silero model. The current scope is local CPU processing for normalized files, not streaming or
production deployment.

## ASR

Faster-Whisper is optional. Install it with `python -m pip install -e ".[asr]"` when running
real ASR locally. For the MVP, use `tiny` or `base` on CPU before trying larger models.

```python
from turn_kernel import detect_speech, normalize_audio, transcribe_audio

audio = normalize_audio("samples/input.mp3", "outputs/audio")
vad = detect_speech(audio, run_id="demo-run")
asr = transcribe_audio(
    audio,
    speech_segments=vad.segments,
    model_name="tiny",
    device="cpu",
    compute_type="int8",
)

print(asr.transcript.text)
print(asr.transcript.segments)
print(asr.processing_time_ms)
```

The default ASR backend loads Faster-Whisper lazily, and the first real model invocation may
download model assets. Unit tests use an injected adapter, so they do not download models or
access the network.

## Turn Policy

Load a YAML preset and evaluate deterministic timing, transcript, confidence, and bot-state
evidence into `WAIT`, `RESPOND`, or `BARGE_IN`.

```python
from turn_kernel import compare_policies, evaluate_turn, load_policy, load_policy_directory

policy = load_policy("configs/balanced.yaml")
decision = evaluate_turn(
    policy=policy,
    transcript=asr.transcript,
    speech_active=False,
    silence_ms=800,
    elapsed_wait_ms=1800,
    speech_duration_ms=900,
)

print(decision.decision)
print(decision.reason)
print(decision.evidence)

policies = load_policy_directory("configs")
comparison = compare_policies(
    [policies["fast"], policies["balanced"], policies["patient"]],
    transcript=asr.transcript,
    speech_active=False,
    silence_ms=800,
    elapsed_wait_ms=1800,
    speech_duration_ms=900,
)
```

The policy engine is rule-based. It does not use an LLM, streaming context, or learned intent
model, so incomplete-phrase handling is a small deterministic heuristic.

## Streamlit Demo

Install the optional demo, VAD, and ASR extras:

```bash
python -m pip install -e ".[demo,vad,asr]"
streamlit run app.py
```

The `vad` extra installs matching Torch and TorchAudio packages for Silero VAD, plus SoundFile
for the Windows WAV backend used by TorchAudio/Silero.
The demo accepts local WAV/MP3 uploads or direct browser microphone recordings, normalizes them,
runs VAD and ASR, compares the three policy presets, and exports a `RunResult` JSON file.
Microphone access requires browser permission. Audio is processed locally as offline file
analysis, not real-time streaming. The first real Silero or Faster-Whisper run may download model
assets; `tiny` Faster-Whisper on CPU is the intended MVP path.

## Policy presets

- `fast`: prioritizes short response delay.
- `balanced`: balances latency against false cutoffs.
- `patient`: waits longer around uncertain or incomplete speech.

All thresholds live in YAML rather than being scattered through runtime code.

## Repository map

```text
configs/                 policy presets
src/turn_kernel/         package source
planning/issues/         six implementation task contracts
tests/                   contract and loader tests
docs/                    product and architecture notes
scripts/                 local publishing helpers
```

## Scope boundary

The v0.1 project does not include telephony, SIP/PSTN, an LLM response generator, TTS, model training, a database, or production-grade streaming. See `docs/PRD.md`.

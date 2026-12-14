---
title: Garv's résumé
url: /resume.pdf
---

Applied AI Engineer focused on LLM agents and AI infrastructure. Bengaluru, India.

## Summary

Computer Science graduate (CGPA 9.06/10, Distinction) with hands-on software engineering experience shipping production Python services, LLM pipelines, and agentic workflows end-to-end. Sole backend owner of a live multi-stage LLM pipeline across 10,000+ recordings (2.4x reliability lift, 2x faster latency); built a multi-tenant real-time voice agent runtime, a cited RAG service (389 tests, 99.8% coverage), and a zero-dependency telemetry SDK on npm. Uses AI coding agents (OpenAI Codex) daily across design, implementation, testing, and documentation.

## Skills

Languages: Python, TypeScript, JavaScript, SQL, C/C++, Java. AI, LLMs and agents: LLM-powered agents, agentic workflows, multi-stage LLM pipelines, RAG, embeddings, hybrid search (RRF), structured outputs, prompt engineering, hallucination reduction, model benchmarking (CPU/GPU), OpenAI, Gemini and Groq APIs. Backend and infra: FastAPI, Node.js, Express, REST APIs, WebSockets, async and event-driven systems, idempotency, retries and dead-letter recovery, integrations with Azure AI Speech, Twilio and n8n, React. Quality and security: pytest, Playwright, eval harnesses, observability and tracing, GitHub Actions and GitLab CI/CD, API-key auth, rate limiting, HMAC, PII redaction, CodeQL, Gitleaks, HIPAA/PHI. Data: PostgreSQL, pgvector, SQLite, Docker, Linux.

## AI Engineer Intern, Starmark Software (VoiClaim, healthcare revenue cycle), Bengaluru, Feb 2026 to Jun 2026

Owned architecture, development, testing, deployment, and production operations as sole backend owner for 4 months of a HIPAA-regulated, multi-stage LLM pipeline (speech transcription and entity extraction) processing 10,000+ payer call recordings.

Raised end-to-end production success 2.4x (23% to 56%) via stage-level observability over 60 days of logs and 7 targeted fixes for extraction hallucinations and run-to-run variance.

Halved per-recording latency (25–45 to 10–20 min) on an async, event-driven Python pipeline by replacing self-hosted GPU models with Azure AI Speech and OpenAI REST APIs, backed by head-to-head benchmarks: 50.1% claim accuracy (OpenAI API) vs. 29.5% (fine-tuned Llama 3.1 8B); 80.9% ASR acceptance (Azure) vs. 43.1% (Whisper Medium).

Eliminated silent failures with deterministic safeguards (retries, conditional rerouting, failed-job recovery, SQL deduplication constraints) and led 6 knowledge-transfer sessions for an 11-person AI team.

## AI Research Intern, Truffl, Bengaluru, Jun 2026 to Aug 2026

Authored a build-ready voice-AI integration spec (SIP/PSTN, RTP/RTCP, STT/TTS handoff, real-time call-state flows) presented to the Founder/CTO, and evaluated 14 Voice AI and CPaaS providers on latency and reliability.

Built a Python/TypeScript evaluation harness (FFmpeg, Silero VAD, Faster-Whisper) and a conversational turn-taking module measuring WER, endpointing delay, and CPU vs. GPU latency across 4 Whisper variants.

## Proposal Analyst Intern, ZionCloud Solutions, Hyderabad, Aug 2026 to Oct 2026

Built a production n8n AI automation workflow for opportunity discovery and qualification, still in active team use after he left; qualified 40+ U.S. Federal/SLED opportunities and contributed technical narratives to 5 submitted proposals.

## Multi-Tenant Voice Agent Runtime (2026)

A multi-tenant voice agent platform with clause-level LLM-to-TTS streaming, 50ms VAD barge-in, two-stage endpointing, and Twilio Media Streams with warm transfer. Includes tinytrace waterfall telemetry, a 15-case eval harness (15/15 passing), API-key auth, rate limiting, idempotent bookings, HMAC webhooks and PII redaction.

## Education

BMS Institute of Technology and Management, B.E. Computer Science and Engineering, Bengaluru, 2022 to 2026. CGPA 9.06/10 (Distinction).

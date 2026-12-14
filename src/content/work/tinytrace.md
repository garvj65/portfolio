---
title: tinytrace
slug: tinytrace
order: 2
repo: tinytrace/
repoUrl: https://github.com/garvj65/tinytrace
kicker: Observability SDK
headline: Tracing for voice pipelines, with zero dependencies.
metrics:
  - { value: "0", label: "runtime dependencies" }
  - { value: "14.6 KiB", label: "browser build, gzipped" }
---

## The problem

Voice agents fail in the gaps between stages. Speech-to-text is slow, or the model takes too long to start talking, or text-to-speech stalls, and the user just hears silence. Most observability SDKs that could show you this pull in dozens of packages and bloat a browser bundle.

## What I built

tinytrace is an error-tracking and tracing SDK for Node.js and browsers, published on npm as @garvj65/tinytrace. It has no runtime dependencies, and the browser build is about 14.6 KiB gzipped.

For AI pipelines it adds traceSpan and recordLatencyBreakdown, so one voice turn becomes a trace with separate spans for STT, the LLM and TTS, tagged by tenant, turn, provider and model. On Node, tags stay isolated per turn with AsyncLocalStorage.

It also ships a small self-hosted collector with a POST /v1/traces endpoint, so a Python or FastAPI service can send spans without installing any SDK. The collector supports API keys, per-key rate limits and idempotency keys.

Two things I cared about beyond tracing:

- PII redaction on both the client and the collector, for phone numbers, emails, tokens, JWTs, private keys and cookies.
- Delivery that survives crashes: an on-disk outbox on Node and an IndexedDB outbox in browsers, with backoff and Retry-After support.

## What happened

The SDK is live on npm with dual ESM and CommonJS entry points and a tree-shakeable browser build. Errors thrown inside a traced turn are linked to the active trace and span, then rethrown unchanged. Traces can be encoded as Sentry envelopes, so it works alongside an existing Sentry setup.

## What I'd do next

Run it inside a real voice agent under load and publish the overhead it adds per turn.

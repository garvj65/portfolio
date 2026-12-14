import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.fonts import addMapping
from pypdf import PdfReader

F = "/usr/share/fonts/truetype/crosextra/Carlito-"
for n, f in [("C", "Regular"), ("C-B", "Bold"), ("C-I", "Italic"), ("C-BI", "BoldItalic")]:
    pdfmetrics.registerFont(TTFont(n, F + f + ".ttf"))
addMapping("C", 0, 0, "C"); addMapping("C", 1, 0, "C-B"); addMapping("C", 0, 1, "C-I"); addMapping("C", 1, 1, "C-BI")
ACC = HexColor("#1b2cc1")

def L(h):  # link
    return f'<link href="https://{h}" color="#1b2cc1">{h}</link>'

HEAD = ["Applied AI Engineer | LLM Agents &amp; AI Infrastructure",
        f'Bengaluru, India | +91 9743011840 | <link href="mailto:garvjhajharia@gmail.com" color="#1b2cc1">garvjhajharia@gmail.com</link> | {L("linkedin.com/in/garvjhajharia")} | {L("github.com/garvj65")}']
SUMMARY = "Computer Science graduate (CGPA 9.06/10, Distinction) with hands-on software engineering experience shipping production Python services, LLM pipelines, and agentic workflows end-to-end. Sole backend owner of a live multi-stage LLM pipeline across 10,000+ recordings (2.4x reliability lift, 2x faster latency); built a multi-tenant real-time voice agent runtime, a cited RAG service (389 tests, 99.8% coverage), and a zero-dependency telemetry SDK on npm. Uses AI coding agents (OpenAI Codex) daily across design, implementation, testing, and documentation."
SKILLS = [
 ("Languages", "Python, TypeScript, JavaScript, SQL, C/C++, Java"),
 ("AI, LLMs &amp; Agents", "LLM-Powered Agents, Agentic Workflows, Multi-Stage LLM Pipelines, RAG, Embeddings, Hybrid Search (RRF), Structured Outputs, Prompt Engineering, Hallucination Reduction, Model Benchmarking (CPU/GPU), OpenAI/Gemini/Groq APIs, OpenAI Codex"),
 ("Backend &amp; Infra", "FastAPI, Node.js, Express, REST APIs, WebSockets, Async &amp; Event-Driven Systems, System &amp; API Design, Idempotency, Retries &amp; Dead-Letter Recovery, Enterprise/Webhook Integrations (Azure AI Speech, Twilio, n8n), React"),
 ("Ops, Quality &amp; Sec", "Automated Testing (pytest, Playwright, eval harnesses), Observability &amp; Tracing (latency waterfalls, log analysis), CI/CD (GitHub Actions, GitLab CI/CD), Security (API-key auth, 429 rate limiting, HMAC, PII redaction, CodeQL, Gitleaks, HIPAA/PHI)"),
 ("Data &amp; Core CS", "PostgreSQL, pgvector, SQLite, Docker, Docker Compose, Linux; Parallel Computing (OpenMP), OS, Networks, DBMS, DSA"),
]
EXP = [
 ("AI Engineer Intern", "Starmark Software Pvt. Ltd. (VoiClaim – Healthcare Revenue Cycle) – Bengaluru, India", "Feb 2026 – Jun 2026", [
  "Owned architecture, development, testing, deployment, and production operations as sole backend owner for 4 months of a HIPAA-regulated, multi-stage LLM pipeline (speech transcription + entity extraction) processing <b>10,000+ payer call recordings</b>.",
  "Raised end-to-end production success <b>2.4x (23% → 56%)</b> via stage-level observability over 60 days of logs (94.6% transcription, 68% extraction) and 7 targeted fixes for extraction hallucinations and run-to-run variance within context-window limits.",
  "Halved per-recording latency (<b>25–45 → 10–20 min</b>) on an async, event-driven Python pipeline (4 concurrent workers) by replacing self-hosted GPU models with Azure AI Speech and OpenAI REST APIs, backed by head-to-head benchmarks: <b>50.1%</b> claim accuracy (OpenAI API) vs. 29.5% (fine-tuned Llama 3.1 8B, 420 samples); <b>80.9%</b> ASR acceptance (Azure) vs. 43.1% (Whisper Medium, 503 calls).",
  "Eliminated silent failures with deterministic safeguards (LLM-output-driven retries, conditional rerouting, failed-job recovery, SQL deduplication constraints); partnered with RCM teams across 50,000+ transcripts and led <b>6 knowledge-transfer sessions</b> for an 11-person AI team."]),
 ("AI Research Intern", "Truffl – Bengaluru, India", "Jun 2026 – Aug 2026", [
  "Authored a build-ready voice-AI integration spec (SIP/PSTN, RTP/RTCP, STT/TTS handoff, real-time call-state flows) adopted for implementation planning and presented to the Founder/CTO; evaluated 14 Voice AI and CPaaS providers on latency and reliability.",
  "Built a Python/TypeScript evaluation harness (FFmpeg, Silero VAD, Faster-Whisper) and conversational turn-taking module (VAD + streaming ASR) measuring WER, endpointing delay, and CPU vs. GPU latency across 4 Whisper variants; led technical demos and workshops."]),
 ("Jr. Proposal Writer", "ZionCloud Solutions – Hyderabad, India", "Aug 2026 – Oct 2026", [
  "Identified repetitive manual bid-sourcing friction and built a production <b>n8n AI automation workflow</b> for opportunity discovery and qualification (still in active team use post-exit); qualified 40+ U.S. Federal/SLED opportunities and contributed technical narratives to 5 submitted proposals."]),
]
PROJ = [
 ("Multi-Tenant Voice Agent Runtime", "github.com/garvj65", "Python, FastAPI, WebSockets, SQLite, Groq, Twilio, tinytrace – 2026", [
  "Engineered a multi-tenant voice agent platform with clause-level LLM-to-TTS streaming, 50ms VAD barge-in, two-stage endpointing, and Twilio Media Streams (/ws/twilio, 8 kHz μ-law ↔ 16 kHz PCM) with warm transfer.",
  "Integrated production observability, security, and evals: tinytrace v2.1.0 POST /v1/traces waterfall telemetry, 15-case eval harness (<b>15/15 passing</b>; <b>17/17 pytest</b>), API-key auth, 429 rate limiting, idempotent bookings, HMAC webhooks, and zero_retention PII redaction."]),
 ("CiteRAG – Cited Q&amp;A Service", "github.com/garvj65/cite-rag", "Python, FastAPI, PostgreSQL/pgvector, React/TS, Docker, Codex – 2026", [
  "Built a containerized hybrid RAG service using OpenAI Codex with verified page-level citations and unanswerable-query refusal (5/5 refused), achieving <b>88% recall@5</b> vs. 6% keyword baseline (MRR 0.705) and <b>45/45 verified citation matches</b> on a 30-question eval set.",
  "Enforced production quality with <b>389 automated tests (99.8% backend branch coverage)</b>, GitHub Actions CI, and one-command Docker Compose."]),
 ("tinytrace v2.1.0 – Telemetry &amp; Tracing SDK", "github.com/garvj65/tinytrace", "TypeScript, Node.js, Express, Playwright | npm – 2026", [
  "Published a zero-runtime-dependency observability SDK (dual ESM/CJS + Browser, AsyncLocalStorage, nested spans, AI/Voice latency helpers traceSpan/recordLatencyBreakdown, Source Map v3, PII redaction) with an ingest server (POST /v1/traces, Idempotency-Key dedupe, 401 API-key auth, sliding-window 429 Retry-After rate limiting).",
  "Validated crash-safe persistent outboxes via hard-kill recovery tests, <b>64 Node tests + Playwright Chromium</b>, and 7/7 green Linux/Windows CI with Gitleaks and CodeQL."]),
]

def build(out, fs, margin):
    s = lambda **k: ParagraphStyle("x", **{"fontName": "C", "fontSize": fs, "leading": fs * 1.16, **k})
    name = s(fontSize=fs * 2.1, leading=fs * 2.4, fontName="C-B")
    sec = s(fontName="C-B", fontSize=fs * 1.12, textColor=ACC, spaceBefore=fs * 0.5, spaceAfter=fs * 0.1)
    body, bul = s(), s(leftIndent=10, bulletIndent=2)
    st = [Paragraph("GARV JHAJHARIA", name)] + [Paragraph(h, body) for h in HEAD]
    st += [Paragraph("SUMMARY", sec), Paragraph(SUMMARY, body), Paragraph("TECHNICAL SKILLS", sec)]
    st += [Paragraph(f"<b>{k}:</b> {v}", bul, bulletText="•") for k, v in SKILLS]
    st.append(Paragraph("EXPERIENCE", sec))
    for t, org, when, bs in EXP:
        st.append(Paragraph(f"<b>{t}</b> | {org} | {when}", s(spaceBefore=fs * 0.25)))
        st += [Paragraph(b, bul, bulletText="•") for b in bs]
    st.append(Paragraph("SELECTED PROJECTS", sec))
    for t, link, stack, bs in PROJ:
        st.append(Paragraph(f"<b>{t}</b> | {L(link)} | {stack}", s(spaceBefore=fs * 0.25)))
        st += [Paragraph(b, bul, bulletText="•") for b in bs]
    st += [Paragraph("EDUCATION", sec),
           Paragraph("<b>BMS Institute of Technology &amp; Management</b> – B.E., Computer Science &amp; Engineering – Bengaluru, India | 2022 – 2026", body),
           Paragraph("<b>CGPA: 9.06/10 (Distinction)</b>", body)]
    SimpleDocTemplate(out, pagesize=A4, leftMargin=margin, rightMargin=margin, topMargin=margin, bottomMargin=margin,
                      title="Garv Jhajharia – Résumé", author="Garv Jhajharia").build(st)

out = sys.argv[1]
for fs, m in [(10.2, 11 * mm), (10, 10 * mm), (9.8, 10 * mm), (9.6, 10 * mm), (9.4, 10 * mm)]:
    build(out, fs, m)
    if len(PdfReader(out).pages) == 1:
        print("fit at", fs, "pt"); break
else:
    print("did not fit on one page")

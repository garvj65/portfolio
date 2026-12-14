# garvj.dev: portfolio site design

Status: approved by Garv, 14 Dec 2026 · 14 Dec 2026 · launch target 15–16 Dec 2026
Visual reference: "Chosen" board on the style canvas (https://claude.ai/artifact/5UsQ6Ltv5novWYM91aSVkP#artboard-Combined)

## 1. Intent

One site that (a) gets recruiters and hiring managers for AI Engineer, FDE and growth-engineer roles to contact Garv, (b) brings in businesses that want an AI agent, and (c) is the home of the Garv Jhajharia brand.

Positioning: "I build AI systems, and I've sat on the side that sells them", with range underneath (retrieval, tracing, real-time systems, quant). The site has to prove the claim, not just state it. That's why it has a working agent that only answers from sources.

## 2. Goals

- A recruiter understands who Garv is and what he's shipped within 30 seconds, on a phone.
- Four deep stories with real numbers from the repos, each linking to its code.
- A visitor can ask an agent about Garv's work and get an answer that cites a source, or an honest "I don't know".
- Businesses see a clear second path ("I also build agents for businesses" → book a call).
- The site keeps looking alive with no effort (/now from GitHub).
- Total running cost: domain only (about $10/year). Everything else is on free tiers.

## 3. Non-goals (v1)

- Lead capture inside the agent (v2, after launch).
- Voice output and mic input in the agent (v1.5, right after launch; see §7).
- Hindi/Hinglish agent.
- A CMS, comments, newsletter, dark-mode toggle, paid analytics.
- Any mention of content creation (Shorts/Reels channels) anywhere on the site.

## 4. Anti-goals: failures even if it "works"

- The agent states anything not in Garv's own material, or answers with a quote that isn't in the source.
- Any number beyond what the repos/READMEs say, or caveats dropped (CiteRAG's n=30 dev-set note stays next to its numbers).
- Trading strategy, trading client or freelance clients identifiable anywhere.
- Relocation or visa talk; DocElla; forks; 2025 practice repos.
- An API key reachable from the browser.
- Looks like a template, reads like AI copy (run the antislop copy rules on every page).
- Broken or cramped on a phone.
- GitHub bio still saying "I can not explain my own work…" at launch.

## 5. Constraints

- Launch: 15–16 Dec 2026. Today is 14 Dec.
- Budget: $0/month. One-off domain purchase approved.
- Gemini free tier: low per-project rate limits; prompts may be used by Google to improve products. Fine, because all content is public.
- Browser speech recognition: Chrome/Edge only; others type.
- Fish Audio `s2.1-pro-free` is free under a fair-use policy. Check the terms again before v1.5.

## 6. Approaches considered

1. **Static site + RAG agent with verified quotes (chosen).** Astro site; one serverless function holds the Gemini key; build-time index of Garv's content; answers verified against sources CiteRAG-style; falls back to quoting the best passage when Gemini is rate-limited. Strongest proof, tightest timeline.
2. **No-LLM agent.** Retrieval only, reads the best passage aloud. Free forever, can't invent, but feels like a search box.
3. **Site first, agent a week later.** Safest launch, but opens without the signature feature.

Garv picked 1, with a voice upgrade (browser STT + Fish Audio TTS) after launch.

## 7. What gets built (decided)

### Brand and look (from the "Chosen" board)
- Hero headline (approved): "A billion dreams, and a million ways to reach each one." The positioning line moves under it: "I build AI systems, and I've sat on the side that sells them."
- "Journey" photo slots: AI-enhanced photos of Garv in different places and poses, added later by Garv. v1 ships with designed empty slots (or no slots) so nothing looks unfinished; photos are labelled as AI-made where they appear.
- Name everywhere: Garv Jhajharia. No alias.
- Editorial base: white ground, Instrument Serif headlines, Inter body, blue accent #1b2cc1, ink #111.
- Terminal accents: JetBrains Mono for repo names (`cite-rag/`) and the agent console (dark #101211, light text, #7cc4ff accent).
- Hints of 3D: one small turning stack of the four projects beside "Selected work", slight 3D tilt on project cards on hover. Both off under prefers-reduced-motion.
- Dark band for the business section.

### Pages
| Path | Content |
|---|---|
| `/` | Nav · hero (headline, one-paragraph intro, "Open to AI Engineer and FDE roles. Available now.", agent console) · Selected work (4 cards) · also-built grid · business band · contact footer |
| `/work/citerag` · `/work/tinytrace` · `/work/nona` · `/work/quant` | Case study: problem → what I built → what happened (numbers) → what I'd do next → links to repo |
| `/notes` + `/notes/[slug]` | Notes, launching with Garv's two latest LinkedIn posts: "My backtest made money on pure noise" and "I tested 12,290 gold trading strategies this week. None of them survived." Each links back to its LinkedIn post. Only what's true goes in: Notes are agent sources |
| `/now` | What Garv's building this week, from public GitHub activity |
| `/resume.pdf` | Résumé download, generalised from the "NVIDIA Applied AI Engineer" version (newest AI-engineer tailoring, 12 Dec), company-specific lines removed |
| `/404` | Designed, links home |

Grid (small cards on home, no own page in v1): voice lab (`speech-runtime` + `turn-taking-kernel`, labelled in progress), PharmaSure, ZionCloud proposal automation (n8n).

Business band: three client agents, all anonymous: a WhatsApp assistant that grew into a personal agent, a lead-finding agent, a content engine for a clipping studio.

### Numbers allowed on the site (source = repo README)
- CiteRAG: 88% Recall@5 (hybrid), 45/45 released quotes verified, 5/5 unanswerables refused, 389 tests. Always with "n=30 development set, not held-out".
- tinytrace: 0 runtime deps, ~14.6 KiB gzipped browser build, on npm as `@garvj65/tinytrace`.
- NONA: 50 Hz state snapshots, 10–40 ms round trip measured (vivo phone + laptop), 91 unit tests.
- Quant: fraud-graph test AP 0.784; misses 95.4% of illicit transactions in steps 43–49.
- Trading research (source = Garv's own public LinkedIn posts, so allowed): 12,290 gold strategies tested in a week, none survived; +695R without costs vs −5,890R with real costs; 424 strategies hit 70%+ win rate, 28 made money; a candle backtest profited on random noise (+$423 → +$3 re-run tick by tick on the same 900 trades); 8.8M real gold ticks; Python engine matches MetaTrader's tester entry for entry. Still no client, no live P&L, no strategy rules beyond what the posts already say.

### Agent v1 (launch)
- UI: the dark console in the hero. Typed input. "hold to talk" is hidden until v1.5.
- Sources indexed at build time: the four case studies, About/résumé text, the READMEs of the 4 deep projects and the grid projects. Nothing else.
- Retrieval: chunk the content; hybrid BM25 + Gemini embeddings (computed at build, stored as JSON), merged with reciprocal-rank fusion; top chunks go to Gemini.
- Generation: a Gemini Flash model with thinking, low thinking budget, through a Vercel serverless function holding the key. The prompt asks for an answer plus exact supporting quotes with chunk ids.
- Verification (CiteRAG rule): every quote must appear verbatim (after whitespace/quote normalisation) in its cited chunk, or the whole answer is withheld and the agent says it can't back that up.
- Refusal: questions outside Garv's material get a short "That's not something I have a source for", plus the contact link.
- Fallback when Gemini returns 429 or errors: show the best-matching passage verbatim with its source link, labelled as a direct quote.
- Every answer shows its sources as links to the page or repo.
- Abuse limits: input length cap, per-IP soft limit per hour, no conversation memory beyond the current session.

### Agent v1.5 (after launch)
- Mic button using the browser's speech recognition (Chrome/Edge); typed fallback elsewhere.
- Spoken replies through Fish Audio `s2.1-pro-free`, proxied by the same serverless function; browser speechSynthesis as fallback.
- Keep the thinking budget minimal on voice turns so replies stay quick.

### Agent v2
- Lead capture: if the visitor sounds like a business, collect name, email and need, and email it to Garv.

### Platform
- Astro static site, deployed on Vercel (free Hobby plan) from a GitHub repo `garvj65/portfolio`.
- Domain: garvj.dev (available on 14 Dec; $9.99 first year, $13/yr renewal via Vercel). Garv buys it on 15–16 Dec when he's paid. Until then the site runs on its free vercel.app address; nothing hard-codes the domain, so switching is a settings change plus updating profile links. .dev is HTTPS-only, which Vercel handles.
- /now: built from the public GitHub API at build time; rebuilt daily (Vercel cron or a scheduled GitHub Action hitting a deploy hook).
- Contact: email only (mailto + visible, copyable address). "Book a call" points to email for now; a scheduling tool comes later.

### Launch checklist (also outside the code)
- GitHub bio rewritten (draft ready before launch).
- LinkedIn and GitHub profile links point to the new domain.
- Open Graph image and per-page titles/descriptions.

## 8. Timeline
- **14 Dec:** repo, design tokens, home, 4 case studies, résumé, deploy to a preview URL.
- **15 Dec:** agent v1 (index, function, verifier, fallback), Notes (1–2 posts), /now, GitHub bio.
- **16 Dec:** phone testing, copy pass, domain live, launch.
- **After launch:** v1.5 voice, then v2 lead capture.

## 9. Left to the builder
- Exact Gemini model ids, chunk size, top-k, thinking budget, rate-limit numbers.
- Astro component structure, CSS approach, how the 3D stack is drawn (CSS 3D is enough).
- How /now groups commits; how often it rebuilds.
- Case-study prose, drafted from the READMEs and checked line by line against them; Garv approves before launch.

## 10. Open
Domain purchase (Garv, 15–16 Dec). Journey photos (Garv, later). Case-study prose sign-off (Garv, before launch).

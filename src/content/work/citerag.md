---
title: CiteRAG
slug: citerag
order: 1
repo: cite-rag/
repoUrl: https://github.com/garvj65/cite-rag
kicker: Retrieval and evaluation
headline: It answers only when it can quote the page.
metrics:
  - { value: "88%", label: "Recall@5, hybrid retrieval" }
  - { value: "45/45", label: "released quotes verified" }
  - { value: "5/5", label: "unanswerable questions refused" }
  - { value: "389", label: "tests in CI" }
caveat: n=30 development set, not held-out.
---

## The problem

Most RAG demos answer everything. Ask something the documents don't cover and you still get a confident paragraph. I wanted a system that would rather say "I can't back that up" than make something up.

## What I built

CiteRAG answers questions over two public NIST AI risk-management PDFs: 112 pages, 149 chunks. Retrieval mixes exact pgvector cosine search with PostgreSQL full-text search and fuses the two rankings with Reciprocal Rank Fusion. If the evidence is weak, it refuses before calling the model at all.

When it does call Gemini, the model has to return a strict JSON answer with citations. Every quoted line is checked, after whitespace normalisation, against the exact chunk it claims to come from. One bad quote and the whole answer is withheld.

The stack is Python 3.12, FastAPI, PostgreSQL 16 with pgvector, and a React front end, with Docker Compose for local runs.

## What happened

On a frozen development set of 30 questions (25 answerable, 5 not), hybrid retrieval reached 88% Recall@5 and 0.7047 MRR@5. All 5 unanswerable questions were refused, and all 45 released quotes matched their source chunks. Keyword search alone collapsed to 6% recall, which is why the hybrid exists.

The verifier did its job in the uncomfortable cases too. Five times the model proposed a quote that didn't match, and five times the full answer was withheld, even when its other quotes were fine.

The most useful finding was a limit. In one answer a verified quote said "should" while the answer said "must". The quote matched the source, but the claim had drifted. Quote matching proves where the words came from. It doesn't prove the answer follows from them.

CI runs 389 tests with 99.8% backend branch coverage, and external API calls are blocked in normal test runs.

## What I'd do next

Build a held-out test set written by someone other than me, since the current 30 questions are a development set. Then add an entailment check for the "should" vs "must" kind of drift that exact quote matching can't catch.

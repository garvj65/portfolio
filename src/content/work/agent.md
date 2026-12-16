---
title: The agent on this site
slug: agent
order: 5
repo: portfolio/
repoUrl: https://github.com/garvj65/portfolio
kicker: Grounded answers
headline: Ask it about my work. It quotes the source or it says no.
metrics:
  - { value: "22/22", label: "questions with the right source in the top 5" }
  - { value: "8/8", label: "off-topic and bait questions refused, live" }
  - { value: "$0", label: "a month to run" }
caveat: 30 hand-written questions, checked against the live site on 16 Dec 2026.
---

## The problem

A chat box on a portfolio is easy to build and easy to embarrass. Ask a plain LLM about someone and it fills the gaps with things that sound right. On a page recruiters read, one made-up line costs more than no answer at all. I wanted the agent to hold the same rule as CiteRAG: every answer points back to text I wrote, or it doesn't answer.

## What I built

At build time the site splits my case studies, notes, résumé and project READMEs into passages and indexes them two ways: BM25 for exact words and Gemini embeddings for meaning, merged with reciprocal rank fusion. A question has to clear a confidence gate before any model is called, so off-topic questions are refused for free.

Gemini then drafts an answer as JSON, with every claim tied to a quote. Each quote has to be at least six words and has to appear in the passage it cites. If any quote fails, the whole answer is refused. Under every answer, "show evidence" opens the exact quotes it rests on.

When the model is rate-limited, the site waits once and retries. If it is still busy, it shows the closest passage word for word, with its source, instead of an error. Each visitor gets 30 questions an hour.

## What happened

I wrote 30 test questions: 22 the site should answer and 8 it should refuse: four off-topic or prompt-injection questions, and four asking for private details that aren't on the site. With keywords alone, the right source lands in the top 5 for all 22; that check runs in CI on every push.

Against the live site, all 8 bait questions were refused. Of the 22 real ones, 12 came back as answers with verified quotes. Nine came back as word-for-word passages, because I fired 30 questions in about a minute and hit the free-tier limit; the retry was added after. One NONA question was refused though the answer was in the text, and one NONA answer missed the measured latency because the page said "round trip" and never "latency". I fixed the wording, and that question now finds its passage.

## What I'd do next

Follow-up questions that remember the last answer. A form that hands a hiring question straight to my inbox. Then voice: browser speech recognition in, Fish Audio speech out, with the same evidence rule underneath.

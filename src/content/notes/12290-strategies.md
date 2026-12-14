---
title: I tested 12,290 gold trading strategies this week. None of them survived.
date: 2026-11-15
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7527775067737554944/
---

That's been the most useful result so far.

A few weeks ago I started learning trading. I wanted a bot for XAUUSD (gold) with a 75% win rate and 100+ trades a day. Instead of building that straight away, I first built a testing setup (Python and MetaTrader 5, with Claude as my pair programmer) and let the data answer.

What I learned:

**1. A backtest shows what you let it show.**

Same strategy, same data, two backtests. Filled at the signal price with no spread, it made +695R. With the spread the broker actually charged, slippage and overnight fees, it lost 5,890R. Half my strategies looked profitable the easy way. About 1 in 9 survived real costs.

**2. More trades meant more losses.**

Every gold trade costs about $0.25 per 0.01 lot before it does anything. Above two trades a day, not a single strategy stayed profitable on data it hadn't seen. My 100-a-day target was the problem.

**3. A high win rate is easy to fake.**

424 strategies hit a 70%+ win rate. 28 made money. Small targets and wide stops give you lots of small wins, then one loss that wipes them out.

**4. Test enough ideas and some will look great by luck.**

So the setup counts every attempt and raises the bar to match. The last two years of data are locked away and haven't been looked at once.

**Where it's going:**

I'm turning this into a self-improving research loop. An AI agent proposes an idea, turns it into exact rules, backtests it with real costs, tests it on unseen data, and logs the result. It logs failures too, so it stops repeating them. The Python engine already matches MetaTrader's own tester on real tick data, entry for entry.

One strategy is close, but it hasn't earned my trust yet. When it does (or doesn't), I'll post that too.

If you've built trading systems: what backtest mistake cost you the most?

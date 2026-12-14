---
title: My backtest made money on pure noise.
date: 2026-11-21
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7529868824779689985/
---

I was testing a scalping strategy for gold and forex: a stepped trailing stop that locks in profit each time price clears the next mark. On 1–5 minute candles it looked great. 85–90% win rate.

Before trusting it, I ran the same rules on prices I generated at random. No strategy can have an edge there.

The candle backtest still showed a profit. On every setting I tried.

The bug: a candle only gives you 4 prices. If price touches your stop and bounces back inside the candle, the backtest never sees it. Trades stay alive that would've closed.

Same 900 random trades, re-run tick by tick: +$423 became +$3.

Then I ran the real setup on 8.8M real gold ticks. The profit was gone. The 85–90% win rate stayed, and it still lost money after spread.

What I do now before trusting any backtest:

1. Run it on random data first. If it makes money there, the bug is in the backtester.
2. Tight exits need tick data, not candles.
3. Win rate isn't edge.

For the quants: image 3 is the same problem barrier-option desks solved decades ago.

OHLC is just discrete monitoring with m = 4.

The script's in the comments if you want to try breaking it.

What's your go-to sanity check before you trust a backtest?

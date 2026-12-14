---
title: Quant and risk
slug: quant
order: 4
repo: quant/
repoUrl: https://github.com/garvj65/graph-based-fraud-detection
kicker: Fraud graphs and backtesting
headline: A good score that hid a collapse.
metrics:
  - { value: "0.784", label: "test average precision" }
  - { value: "95.4%", label: "illicit transactions missed, steps 43–49" }
  - { value: "12,290", label: "gold strategies tested, none survived" }
  - { value: "+$423 → +$3", label: "noise-test profit, candles vs ticks" }
---

## The problem

Both projects here started with a number that looked good. The work was finding out whether it was real.

## What I built

**Fraud detection on a transaction graph.** An offline benchmark on the Elliptic Bitcoin graph. It compares weighted tabular models, extra graph features from NetworkX, and small GNNs from PyTorch Geometric, all under one chronological split, with five seeds per model.

**A backtesting setup for gold.** A testing setup in Python and MetaTrader 5 for XAUUSD strategies, with real spread, slippage and overnight fees, a locked-away final two years of data, and a check that the Python engine matches MetaTrader's own tester entry for entry on real tick data.

## What happened

**The fraud model looked fine on average and wasn't.** The selected model (XGBoost plus graph structure) reached 0.784 test average precision. The GNNs didn't beat it. But splitting the test period showed a collapse from step 43 onward: the model missed about 95.4% of known illicit transactions while still flagging 9.3% of all transactions for review. The aggregate score hid it.

**12,290 strategies, none survived.** With no costs, one strategy made +695R. With the costs the broker actually charges, it lost 5,890R. 424 strategies hit a 70%+ win rate, and only 28 of those made money.

**A backtest that made money on random noise.** A scalping exit looked great on 1 to 5 minute candles. I ran the same rules on randomly generated prices, where no strategy can have an edge, and it still showed a profit. A candle only gives you four prices, so stops that were touched and bounced back inside a candle never triggered. Re-run tick by tick, the same 900 random trades went from +$423 to +$3. On 8.8M real gold ticks, the profit was gone.

## What I'd do next

For the fraud model, test monitoring rules that warn earlier than step 44, on a new chronological period. For trading, keep the research loop running: an agent proposes an idea, turns it into exact rules, backtests it with real costs, tests it on unseen data, and logs failures so it stops repeating them.

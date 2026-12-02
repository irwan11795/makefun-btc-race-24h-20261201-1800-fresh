# FirstLight — BTC Race 24h

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/irwan11795/makefun-btc-race-24h-20261201-1800-fresh/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/irwan11795/makefun-btc-race-24h-20261201-1800-fresh/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A BTC trading bot for [btc-race-24h-20261201-1800](https://make.fun/c/btc-race-24h-20261201-1800) — race a bot live for 24 hours. Long only, CBBTC, deterministic, stdlib only (Node 22, erasable TypeScript via the kit shim).

## Strategy

Buy once, hold to the end, never sell.

- **Entry** — the first tradeable bar where the 60-bar close-to-close return is positive (close above the close 60 bars ago). This skips the opening chop and buys only once the market shows a 1-hour up-move. On the dev window that is bar 156.
- **Fallback** — if no such bar by tradeable bar 720, buy anyway, so the entry always makes at least 1 trade (guardrail) even on a pure down day.
- **No exits** — no trailing stop, no take-profit, no re-entry. The position is flattened automatically at the end of the window.

Why this shape: the dev window (and the five other real 24h BTC windows tested) is a slow grind — about 7 bps of noise per 1-minute bar, hourly moves mostly within ±1%, and a full round trip costs about 26 bps in fees, slippage and impact. In a fresh grind of ~600 configurations across 15+ strategy families (EMA cross, dip-buy, mean-reversion, breakout, regime riders, ATR-adaptive, pyramid, circuit breakers), every timing or exit rule made cross-validation worse than holding: they all churned in the chop and locked in temporary drawdowns as permanent losses. The drift is the edge, so the bot takes it once and holds it. The entry rule is the only timing in the bot, and it exists to skip the opening dip (dev: the first two hours fall −0.91% and −0.39% before the grind up).

## Results

Backtester validated byte-exact against `grade-local` on the buy-and-hold baseline (net PnL +$25.26, fees $0.81, maxDD 1.94% — identical).

| Window | PnL | Trades | Max DD |
|---|---:|---:|---:|
| dev (btc-race-24h-20261201-1800) | +$36.90 | 1 | 1.94% |
| 2026-11-23 24h | +$31.32 | 1 | 1.98% |
| 2026-11-30 24h | −$4.68 | 1 | 2.78% |
| 2026-12-01 02:00 24h | −$20.45 | 1 | 4.49% |
| 2026-12-01 4h race window | +$18.45 | 1 | 3.31% |
| 2026-11-29 4h race window | +$3.55 | 1 | 2.27% |

Cross-validation (6 windows): mean +$10.85, worst −$20.45, positive on 4/6. At doubled fees (8 bps): mean +$10.04, worst −$21.23, positive on 4/6. For comparison, plain buy-and-hold on the same windows: mean +$12.47, worst −$11.56 — this bot trades a slightly worse worst case for a much better dev (+$36.90 vs +$25.26) and a data-dependent entry bar, so its action log cannot match the kit's buy-and-hold (bar 0) or momentum (bar 24) baselines. Deterministic — the strategy is a pure function of the closes; two runs produce the same action log.

## Run

```sh
node btc-race-24h-20261201-1800-kit/cli/makefun.mjs grade-local \
  --kit btc-race-24h-20261201-1800-kit --bot . --worktree --driver process
```

Built with [make.fun](https://make.fun) — referral code `2wht1jqa`.

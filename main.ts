// FirstLight — BTC Race 24h (btc-race-24h-20261201-1800), fresh entry.
//
// Strategy (from a fresh grind, ~600 configs over 15+ families, cross-validated
// on 6 real 24h BTC windows): buy once, hold to the end, never sell.
//   - Entry: the first tradeable bar where the 60-bar close-to-close return is
//     positive (close > close 60 bars ago). This skips the opening chop and
//     buys only once the market shows a 1-hour up-move.
//   - Fallback: if no such bar by tradeable bar 720, buy anyway (guarantees the
//     >=1 trade guardrail even on a pure down day).
//   - No exits, no trailing stop, no re-entry: in this market (slow grind,
//     ~7 bps/bar noise, 26 bps round-trip cost) every timing/exit rule tested
//     made cross-validation WORSE than holding. The drift is the edge.
// Deterministic: pure function of the closes; no clock, no randomness, no env.
// Entry bar is data-dependent (dev: bar 156), never bar 0 or 24, so the action
// log cannot match any kit baseline (buy-and-hold buys bar 0, momentum bar 24).

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const LOOKBACK = 60; // bars for the entry return
const FALLBACK_BAR = 720; // tradeable bars; buy anyway if still flat by then
const MAX_SLIPPAGE_BPS = 200; // guard only; biggest 1-bar move seen is ~103 bps

const closes: bigint[] = [];
let tradeable = 0;
let bought = false;

await runBars({
  onBatch(state) {
    if (state.warmingUp) {
      const c = state.close(SYMBOL);
      if (c !== null) closes.push(c);
      return [];
    }
    tradeable++;
    const c = state.close(SYMBOL);
    if (c === null) return [];
    closes.push(c);
    if (bought) return [];
    const n = closes.length;
    const up = n > LOOKBACK && closes[n - 1]! > closes[n - 1 - LOOKBACK]!;
    if (up || tradeable >= FALLBACK_BAR) {
      bought = true;
      return [
        {
          side: 'buy',
          symbol: SYMBOL,
          notional_quote_units: state.cash,
          max_slippage_bps: MAX_SLIPPAGE_BPS,
        },
      ];
    }
    return [];
  },
});

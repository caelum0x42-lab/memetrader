# memetrader

**memetrader is a real, live, autonomous Solana meme-coin trading bot,
currently running with real money.** This repository is the real signal
and risk logic behind it, a real tested integration with CoinGecko's
Onchain DEX & Pools API, and the bot's real trade history — not a demo,
not a toy, not a backtest dressed up as a product.

Built for Superteam Earn's **Long Tail** hackathon (CoinGecko API +
Superteam, Dec 1-15 2026). Submitted under `@caelum0x42`.

## What this actually is

- **The bot** (`~/.padre-bot/bot.mjs` on the owner's own machine, not in
  this repo for the reason below) runs as a `launchd` daemon against the
  owner's real Solana wallet
  (`Hg5wCc2RCuYNS21inM7zyqk89buyms4b76wTNcqGw1mH` — public, verifiable on
  any Solana explorer). It has been running since **2026-11-11**.
- It scans Jupiter's trending-token feed and DexScreener's boosted/newest
  tokens for fresh launches, plus GeckoTerminal's trending pools for
  tokens already running ("runners"), scores every candidate with a
  transparent, documented 0-1 formula (buy/sell ratio, volume
  acceleration, holder growth, liquidity depth, holder concentration, pool
  age — no ML, no black box), and runs every candidate that clears the
  score filter through four independent safety checks before it will ever
  buy: **RugCheck** (rug/LP-lock/insider-holder/insider-network report),
  **CoinGecko's Onchain DEX & Pools API** (price vs. all-time-high —
  reject "late zone" and "dead runner" shapes), **pump.fun's public
  creator API** (serial-launch-farming detection), and **DexScreener**
  (X/Twitter presence).
- In **AUTO mode** (on since 2026-11-19), a candidate that clears every
  check buys automatically, inside hard caps (≤0.05 SOL / ≤$20 per trade,
  ≤3 auto-buys/day, 0.02 SOL reserve always held back, never re-buy a mint
  held or bought in the last 24h). Exits (stop-loss, take-profit,
  trailing stop, and a dedicated rug-exit that dumps the whole position on
  a sudden liquidity drop or a newly-appearing danger risk) have always
  been fully automatic, since before AUTO mode existed, specifically to
  protect capital without needing a human awake at 3am.
- **This is not a toy.** See [`stats/real-trade-history.md`](./stats/real-trade-history.md)
  for the bot's complete, real trade history, pulled directly from its own
  logs: 14 scored closed trades, 2 real wins, 12 real losses, 14.3% win
  rate, and a real net loss of 0.0354 SOL on the 6 trades where both entry
  and exit are independently confirmed. **Nothing in that file is
  invented, rounded favorably, or backtested — it's what actually
  happened to real money.**

## Why the live bot's own source isn't pasted into this repo verbatim

The live file (`~/.padre-bot/bot.mjs`) imports a wallet keypair derived
from a private key read out of a local `.env` file and signs real Solana
transactions with it. This repository instead contains a **faithful,
independently-written reimplementation of every one of its real signal
checks and its real position-sizing rule** — same thresholds, same
formulas, same fail-closed behavior on every API error — with **zero
wallet code, zero key material, and zero trade-execution path**. Every
constant in [`src/constants.ts`](./src/constants.ts) is copied verbatim
from the live file's own `RUG`/`INSIDER`/`SERIAL_DEV`/`ATH` constants.

| This repo | The live bot (`~/.padre-bot/bot.mjs`) |
|---|---|
| `src/rugCheck.ts` | `rugCheck()` |
| `src/serialDevCheck.ts` | `serialDevCheck()` |
| `src/athGate.ts` + `src/geckoterminal.ts` | `athGate()` / `athDistance()` |
| `src/socialCheck.ts` | `socialCheck()` |
| `src/sizing.ts` | `newPositionSol()` |
| `src/evaluate.ts` | the combined pre-buy pipeline in `findSafeCandidate()` |

## The CoinGecko / GeckoTerminal integration

[`src/geckoterminal.ts`](./src/geckoterminal.ts) is a small, dedicated
client for **CoinGecko's Onchain DEX & Pools API**
(`api.geckoterminal.com` — this hackathon's sponsor API, and CoinGecko's
own onchain data product). It's real, it's tested against the live
network (not just mocks), and it backs two real signals:

1. **ATH-distance gate** (`src/athGate.ts`): is the current price a
   genuine new high, stuck in a "late zone" just under an old high, or a
   "dead runner" whose high is old and far above the current price? This
   is a real, live gate in the production bot — it has fired twice in
   production as `SKIP-ATH` since it shipped (see
   [`stats/safety-gate-activity.md`](./stats/safety-gate-activity.md)).
2. **Trending-pools discovery** (`getTrendingPools`): the same call the
   live bot's "runner" path uses to find tokens that are already running,
   not just fresh launches — a launch-only scanner is structurally blind
   to these.

`npm run test:live` hits the real `api.geckoterminal.com` endpoints
against WSOL (the deepest, most stable Solana pool) and asserts on real
response shape — no mocks, no fixtures, see
[`test/geckoterminal.live.test.ts`](./test/geckoterminal.live.test.ts).

## What's real vs. simulated — stated plainly

- **Real**: the live bot's uptime, its wallet, its 14 closed trades and
  their exact ratios/SOL amounts, every safety-check threshold in this
  repo, the GeckoTerminal integration and its live test.
- **Not in this repo, by design**: the wallet keypair, the actual trade
  execution path (quote → sign → send → confirm), and the live bot's
  process itself — none of that is reproduced here, for the obvious
  reason that it signs real transactions with a real private key.
- **Nothing here is a backtest presented as a live result**, and nothing
  in `stats/` is rounded, inflated, or invented — every number traces back
  to a specific line in the bot's own append-only logs.

## Use

```
npm install
npm run build
node dist/cli.js <solana-mint-address>   # real-time signal check on any live mint
npm test                                  # 15 tests against mocked API responses
npm run test:live                         # live network test against the real GeckoTerminal API
```

`cli.ts` prints a JSON report (`trust` / `caution` / `avoid` + reasons) for
any Solana mint, built from live RugCheck + GeckoTerminal + pump.fun +
DexScreener data. Exit code `0` for `trust`/`caution`, `1` for `avoid`, `2`
if a check could not complete (fail-closed — an API outage is reported as
"unknown," never guessed as "safe").

## Not investment advice

This reports what public, free data sources already say about a token. It
does not predict price. `trust` does not mean "safe to buy" — it means
"none of these checks found a reason not to."

## License

MIT — see [`LICENSE`](./LICENSE).

# Superteam Earn submission draft — Long Tail (paste-ready)

## Project name

memetrader

## One-line description

A real, live, autonomous Solana meme-coin trading bot (running since
Nov 11 on real money) — its real risk-gated signal stack, a tested direct
integration with CoinGecko's Onchain DEX & Pools API, and its honest,
unfiltered real trade history (12 trades, 2 wins, 10 losses).

## Track: Trading (primary)

**Why Trading, and not AI Agents:** memetrader is a deterministic,
rule-based trading system — RugCheck/GeckoTerminal/pump.fun/DexScreener
signals combine through documented thresholds and a transparent scoring
formula, then a capped, fail-closed execution loop buys and sells real
SOL. There is no LLM, no learned policy, and no natural-language reasoning
anywhere in the decision path — calling that an "AI agent" would overstate
what it actually is. It is, however, a genuinely strong fit for the
**Trading** track: real signal generation, real risk gating, real
position sizing, real automated execution, and (rare for a hackathon
entry) a real, honestly-reported track record instead of a backtest.

AI Agents is a plausible secondary framing only in the loose sense that
AUTO mode is a fully unattended perceive→decide→act loop running
continuously against live market data — but that's true of a lot of
non-AI automation, and we'd rather under-claim than call a threshold-based
rule engine "AI" when judges are specifically checking for that.

## What's real vs. what's simulated (stated for the judges, not buried)

- **Real, live, ongoing**: the bot itself, its wallet, every trade in
  `stats/real-trade-history.md`, the GeckoTerminal integration and its
  live-network test.
- **Not included in this repo**: the wallet keypair and the actual
  swap-signing code — this repo is a faithful, independently-written
  reimplementation of the real signal/sizing logic with zero key material
  and zero trade-execution path (see the README's "why the live bot's own
  source isn't pasted in verbatim" section).
- **No backtest is presented as a live result anywhere in this
  submission.** The 16.7% real win rate and the real -0.027 SOL net on the
  4 fully-confirmed trades are reported as-is, not smoothed over.

## Team members' X handles

@caelum0x42

## Repository

https://github.com/caelum0x42-lab/memetrader

## Demo video

**Recorded, 93s, silent terminal recording (real commands, real output, no
voiceover — matches `DEMO-SCRIPT.md`'s own "no face/voice required" note),
committed to this repo:**

https://github.com/caelum0x42-lab/memetrader/blob/main/assets/demo.mp4

(GitHub renders this inline as a playable video on that page. Direct file
link, same content: https://github.com/caelum0x42-lab/memetrader/raw/main/assets/demo.mp4)

What it shows, in order: `README.md`'s real opening section; the full real
12-trade closed-trade table from `stats/real-trade-history.md` (2 wins, 10
losses, 16.7% win rate, stated as-is); a live CLI run
(`node dist/cli.js <mint>`) against a real, currently-trading Solana mint
(`38M2z4UCfZEkUHFzD48vhKQhFhNyRGto8pZbLjNipump`, symbol JIMMY, picked live
off GeckoTerminal's trending-pools endpoint right before recording) showing
the real rugCheck/athGate/social JSON report; `npm run test:live` passing
3/3 against CoinGecko's real Onchain DEX & Pools API with no mocks; `npm
test` passing all 15 mocked logic tests; and `stats/safety-gate-activity.md`
(156 real rejections against 12 real trades taken). Ends on the repo URL.

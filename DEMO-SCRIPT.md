**Recorded 2026-12-03** — final video at `assets/demo.mp4` (93s, silent,
real terminal recording per this script, mint used:
`38M2z4UCfZEkUHFzD48vhKQhFhNyRGto8pZbLjNipump`). See `SUBMISSION-DRAFT.md`
for the paste-ready link.

**Update, 2026-12-04**: the trade counts spoken below (12 trades, 16.7%
win rate, 156 rejections) are exactly what the video shows and real as of
the recording — unchanged here, since the video itself can't be edited
after the fact. The bot has since closed 2 more real trades (both
losses); current totals are 14 trades / 2 wins / 14.3% / 191 rejections —
see `stats/real-trade-history.md` and `stats/safety-gate-activity.md`.

# Demo video script (terminal recording, no face needed, ~90-120s)

Goal: show the real signal pipeline running against a real live token, and
a clear look at the bot's real historical trade results. Record with any
screen recorder (QuickTime screen recording, OBS, or `asciinema`). No
editing needed beyond a straight cut if a command runs long.

## Setup (not recorded)

```
git clone https://github.com/caelum0x42-lab/memetrader.git
cd memetrader
npm install
npm run build
```

## Shot 1 (~10s) — who this is

Show `README.md`'s opening section (`cat README.md | head -20` or just
scroll it in an editor). Say or caption: "memetrader is a real, live
Solana trading bot, running since November 11th on real money. This is
its real signal logic and its real results."

## Shot 2 (~15s) — the real trade history

```
cat stats/real-trade-history.md
```

Scroll slowly through the trade table. Call out: "12 real closed trades,
2 real wins, 10 real losses — 16.7% win rate. This isn't cherry-picked;
it's every trade the bot has logged."

## Shot 3 (~40s) — the live signal check, against a real mint

Pick any live, currently-trading pump.fun or Solana meme mint (check
`https://pump.fun/board` or `https://dexscreener.com/solana` right before
recording for one that's live). Run:

```
node dist/cli.js <mint-address>
```

Narrate while it runs: "This is hitting four real, free APIs right now —
RugCheck for rug risk, CoinGecko's Onchain DEX & Pools API for
all-time-high distance, pump.fun for the creator's launch history, and
DexScreener for social presence." Let the JSON report print fully; point
out the `verdict` and `reasons` fields.

## Shot 4 (~15s) — the live GeckoTerminal test, unmocked

```
npm run test:live
```

Narrate: "This test doesn't mock anything — it's a real call to
CoinGecko's Onchain API right now, asserting on the real response." Let
the 3 passing tests print.

## Shot 5 (~15s) — the full mocked test suite

```
npm test
```

Narrate: "And this is the full logic test suite — every threshold branch
in the real bot's safety pipeline, verified against mocked responses: 15
tests." Let it finish green.

## Close (~10s)

Show `stats/safety-gate-activity.md` for a second — "156 real rejections
against 12 real trades taken. The gates are doing real work." End on the
GitHub repo URL on screen.

## Notes

- No face, no voice required — captions or text-to-speech over the
  terminal recording are fine.
- If a pasted mint address happens to fail a check with a network error
  rather than a verdict, that's expected fail-closed behavior — just pick
  another live mint, or narrate the fail-closed behavior itself ("see,
  it refuses to guess 'safe' on an API error").

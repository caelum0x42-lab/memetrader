# Safety-gate activity — real counts from `~/.padre-bot/bot.log`

Pulled 2026-12-03. These are plain counts of log lines the live bot has
written since its first run (2026-11-11), proving the safety pipeline runs
for real on every scan cycle, not just in tests.

| Event | Count | Meaning |
|---|---|---|
| `SCAN` cycles logged | 1,589 | Total discovery scans run (every ~5 scan cycles, see `CFG.scanEvery`) |
| `SKIP-RUG` | 111 | Candidates rejected by RugCheck (danger risk, low LP-lock, high dev/insider holding, or ≥3 insider networks) |
| `SKIP-SAFETY` | 38 | A safety check (rug/social/ATH/serial-dev) threw (API error/timeout) — fails closed, candidate skipped, not bought |
| `SKIP-AUTO` | 4 | A candidate cleared every pre-buy check but AUTO mode's own re-quote/cap/drift/impact check rejected it right before the swap |
| `SKIP-X` | 2 | No X/Twitter presence listed, or a reused handle across two mints |
| `SKIP-ATH` | 1 | Rejected as "late zone" or "dead runner" by the CoinGecko/GeckoTerminal ATH gate |
| `SKIP-SERIAL` | 0 | No candidate has yet been rejected specifically for ≥10 pump.fun launches/24h (the serial-dev *halving* at 5-9 launches has fired — see `insiderHalved`/`serialHalved` flags on individual proposals — but no candidate has hit the full 10+ skip threshold yet) |

For scale: 111 `SKIP-RUG` + 38 `SKIP-SAFETY` + 4 `SKIP-AUTO` + 2 `SKIP-X` +
1 `SKIP-ATH` = **156 real rejections** against **12 trades actually
taken** — the gate stack is doing real work, not passing everything
through.

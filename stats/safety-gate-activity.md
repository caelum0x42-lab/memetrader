# Safety-gate activity — real counts from `~/.padre-bot/bot.log`

Pulled 2026-12-03, refreshed 2026-12-04. These are plain counts of log
lines the live bot has written since its first run (2026-11-11), proving
the safety pipeline runs for real on every scan cycle, not just in tests.

| Event | Count | Meaning |
|---|---|---|
| `SCAN` cycles logged | 1,773 | Total discovery scans run (every ~5 scan cycles, see `CFG.scanEvery`) |
| `SKIP-RUG` | 123 | Candidates rejected by RugCheck (danger risk, low LP-lock, high dev/insider holding, or ≥3 insider networks) |
| `SKIP-SAFETY` | 60 | A safety check (rug/social/ATH/serial-dev) threw (API error/timeout) — fails closed, candidate skipped, not bought |
| `SKIP-AUTO` | 4 | A candidate cleared every pre-buy check but AUTO mode's own re-quote/cap/drift/impact check rejected it right before the swap |
| `SKIP-X` | 2 | No X/Twitter presence listed, or a reused handle across two mints |
| `SKIP-ATH` | 2 | Rejected as "late zone" or "dead runner" by the CoinGecko/GeckoTerminal ATH gate |
| `SKIP-SERIAL` | 0 | No candidate has yet been rejected specifically for ≥10 pump.fun launches/24h (the serial-dev *halving* at 5-9 launches has fired — see `insiderHalved`/`serialHalved` flags on individual proposals — but no candidate has hit the full 10+ skip threshold yet) |

For scale: 123 `SKIP-RUG` + 60 `SKIP-SAFETY` + 4 `SKIP-AUTO` + 2 `SKIP-X` +
2 `SKIP-ATH` = **191 real rejections** against **14 trades actually
taken** — the gate stack is doing real work, not passing everything
through.

*(Updated 2026-12-04 from a fresh `grep -c` over the live `bot.log`; the
2026-12-03 figures above this line in git history read 1,589/111/38/4/2/1/0
— the bot kept scanning and rejecting candidates in the background between
the two reads, same gates, same thresholds.)*

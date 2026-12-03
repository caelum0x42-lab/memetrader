# Real trade history — memetrader, owner's live wallet

**Every number below is read directly from the live bot's own append-only
logs (`~/.padre-bot/bot.log`, `~/.padre-bot/trades.log`,
`~/.padre-bot/approved-trades.json`) on 2026-12-03. Nothing here is a
backtest, a simulation, or a projection. This is the owner's real wallet,
trading real SOL on Solana mainnet.**

Wallet (public address, safe to publish — it's public on-chain anyway):
`Hg5wCc2RCuYNS21inM7zyqk89buyms4b76wTNcqGw1mH`

Live balance at the time this was written (read-only RPC call to
`api.mainnet-beta.solana.com`, 2026-12-03): **0.10911175 SOL**
(≈ $7.30 at the live SOL/USD price pulled from CoinGecko's own
`api.geckoterminal.com/api/v2/simple/networks/solana/token_price` endpoint
at 2026-12-03T08:11:50Z: $66.90/SOL — both numbers are live reads, not
assumptions).

## Bot history

- First run: **2026-11-11** (first `START` line in `bot.log`).
- Mode history: fully autonomous loop (2026-11-11 → 2026-11-18) → approval
  mode, every buy proposed and owner-approved (2026-11-18 → 2026-11-19) →
  AUTO mode added on top (2026-11-19 → now): buys that clear every safety
  gate execute unattended, within hard caps; exits (stop/take-profit/
  trailing/rug-exit) have always been fully automatic to protect capital.
- As of this write-up: **0 open positions** (`positions.json` = `{}`),
  bot alive and scanning (`launchd` job `com.padre.bot`).

## Every closed round-trip trade with a logged exit multiple

The bot logs every exit as `SELL <reason> x<ratio> <symbol> ... ≈<SOL> SOL
<tx link>`, where `ratio` = exit value ÷ entry cost basis, computed by the
bot itself from its own position-tracking state. This table is every such
line in `bot.log`, in order:

| # | Date (UTC) | Symbol | Exit reason | Ratio | SOL out (logged) | Win/Loss |
|---|---|---|---|---|---|---|
| 1 | 2026-11-12 | Max | STOP | x0.64 | 0.0351 | Loss |
| 2 | 2026-11-12 | mihao | STOP | x0.69 | 0.0346 | Loss |
| 3 | 2026-11-12 | HUNG | STOP | x0.65 | 0.0323 | Loss |
| 4 | 2026-11-12 | TROLL | TIME (24h) | x0.93 | 0.0464 | Loss |
| 5 | 2026-11-12 | neet | TIME (24h) | x0.90 | 0.0450 | Loss |
| 6 | 2026-11-12 | DacityCoin | TIME (24h) | x0.84 | 0.0421 | Loss |
| 7 | 2026-11-14 | FOOD | STOP | x0.69 | 0.0343 | Loss |
| 8 | 2026-11-19 | HOGE | STOP | x0.70 | 0.1188 | Loss (basis ambiguous — see note) |
| 9 | 2026-11-27 | Santaball | TPSMALL (AUTO) | x1.18 | 0.0591 | **Win** |
| 10 | 2026-12-01 | SICLA | TPSMALL (AUTO) | x1.15 | 0.0576 | **Win** |
| 11 | 2026-12-01 | cleudia | STOP (AUTO) | x0.70 | 0.0349 | Loss |
| 12 | 2026-12-01 | RIPBUFFET | STOP (AUTO) | x0.43 | 0.0214 | Loss |
| 13 | 2026-12-03 | q/acc | STOP (AUTO) | x0.69 | 0.0172 | Loss |
| 14 | 2026-12-03 | QEPE | EXIT-RUG (AUTO, liq -96%) | — | 0.0244 | Loss |

**Win rate across all 14 logged closes: 2/14 = 14.3%.**

*(Rows 13-14 added 2026-12-04: two more real AUTO-mode round trips closed
since this file was first written on 2026-12-03 — the bot kept trading in
the background. q/acc hit its stop-loss; QEPE's position was dumped by the
`EXIT-RUG` branch after its pool lost 96% of its liquidity in one cycle
[$38,274 → $1,432] — a real liquidity-pull event, not an ordinary
stop/take-profit exit, so it has no logged ratio.)*

Three additional positions — SNACC (2026-11-11), NIO (2026-11-13), and a
second FOOD position (2026-11-13, distinct from row 7 above) — show a
`CLOSED` line (token balance reached zero) with **no exit ratio or SOL
amount logged**. (Unrelated to rows 13-14 above, which do have logged `SOL out` values —
QEPE's `EXIT-RUG` line logs the SOL out but not a ratio.) The bot only
logs `CLOSED` without a multiple when a
position's balance goes to zero through a path other than its own `sell()`
call (e.g. the position was fully wiped before the exit loop's next
60-second cycle ran, or a rug set the balance to effectively zero). These
are **not scored** here — reporting a win/loss on them would require
inventing a number that was never actually logged, which this write-up
will not do.

## Entry-cost basis: what's confirmed vs. what's implied

CFG's `buySol` has been a constant **0.05 SOL** since the very first
`START` line in `bot.log` (2026-11-11) and is still 0.05 SOL today. The
owner's approval-mode ledger (`approved-trades.json` / `trades.log`), which
only exists from 2026-11-18 onward, independently confirms a **0.05 SOL**
entry for 4 of the 12 trades above: Santaball, SICLA, cleudia, RIPBUFFET
(all AUTO-mode). For those 4, entry and exit are both independently logged,
so the real net SOL P&L is exact, not derived:

| Symbol | Entry (logged) | Exit (logged) | Net SOL | Win/Loss |
|---|---|---|---|---|
| Santaball | 0.0500 | 0.0591 | **+0.0091** | Win |
| SICLA | 0.0500 | 0.0576 | **+0.0076** | Win |
| cleudia | 0.0500 | 0.0349 | **-0.0151** | Loss |
| RIPBUFFET | 0.0500 | 0.0214 | **-0.0286** | Loss |
| q/acc | 0.0250 (halved, 1 insider net) | 0.0172 | **-0.0078** | Loss |
| QEPE | 0.0250 (halved, 1 insider net) | 0.0244 | **-0.0006** | Loss |
| **Net (these 6 AUTO trades)** | | | **-0.0354 SOL (≈ -$2.37 at $66.90/SOL)** | 2 win / 4 loss (33.3%) |

(q/acc and QEPE entries are logged at **0.025 SOL**, not the full 0.05 SOL
— `newPositionSol()`'s graded insider-network rule halves size when
exactly 1-2 insider/bundler networks are detected; both `PROPOSE` lines
log `nets 1 [HALVED]`, confirmed in `bot.log`.)

For the 7 trades that predate the approval-mode ledger (rows 1-7 above —
the original fully-autonomous-loop era, 2026-11-11 to 2026-11-18), there is
no separately-logged entry-cost row. Dividing each trade's logged SOL-out
by its logged ratio (both bot-computed, real numbers) implies an entry of
~0.0497-0.0548 SOL for every one of them — consistent with, but not an
independent confirmation of, the constant `buySol: 0.05`. This write-up
reports their **ratios** (hard facts, logged by the bot) and flags the
**absolute entry SOL** for this era as *implied, not independently
confirmed* — stated honestly rather than presented as equally solid as the
4 AUTO trades above.

Row 8 (HOGE) is flagged separately: its logged ratio (x0.70) applied to its
logged exit (0.1188 SOL out) implies an entry near **0.17 SOL** — more than
3x the single 0.05 SOL `APPROVED-BUY` logged for HOGE in `trades.log`. The
likely explanation is one or more additional manual top-up buys on the same
position that were not separately logged with an amount (the bot's `MERGE
approved` step only logs the mint, not the SOL amount added). Rather than
guess, this is reported as an open data-quality note, and HOGE's SOL P&L is
excluded from every aggregate above.

## Live balance, re-checked 2026-12-04 (read-only RPC, no trade made)

A fresh `getBalance` call to `api.mainnet-beta.solana.com` against the
same wallet address, run while updating this file, returned **97,607,577
lamports = 0.097607577 SOL** — matching the bot's own `STATUS cash 0.0976`
line exactly (no drift between the chain and the bot's internal ledger).
This is lower than the 0.10911175 SOL figure quoted above from
2026-12-03 because of the two additional real losing trades (q/acc,
QEPE) added as rows 13-14 above, not because of any discrepancy.

## Everything is independently checkable

Every mint and transaction signature above resolves on a public Solana
explorer, e.g.:

- Santaball buy: `https://solscan.io/tx/4EfqLvazqBaBvg39mrPynYbxnc2girXgJPtjxcQRthguj3VTEa9L2yAsehdqdBwcDtUiw1SgcbjrNmkLtpTerCEP`
- Santaball sell: `https://solscan.io/tx/3MZRHHQyNbkzodTT4GZiYy8ZYi3HiH3aCk5RdoQiuseTUqE688UtZRw8USRyY2ECcwkheTbV88oqD1nUH8z69piq`
- SICLA buy: `https://solscan.io/tx/73YHRXM8qtDMRmTGkDuD3pL8DDLG6KG6dpzDGZM1nLL6Cy2zjqfASiKXrNxcjc5AoxL4mZPmxLg9HV7WhkETRZg`
- q/acc sell: `https://solscan.io/tx/D4DTAfypE3fAnDdj2JXQV3Jor2sqvqaRqPi5jPzJG55Jn64yYeMvPXjaEXEL7RQAuNFfcJihsrGJWQp4LFrKAbj`
- QEPE sell (EXIT-RUG): `https://solscan.io/tx/PXj3aX1cThEAeFtwnndp8Lb8yQUCrPu5X4ym4VJ7v8FV2pCfmWa6ybUzyUsHZxDbyu5oEq4QQtgjoyCX4SqGG1u`
- Wallet address (all activity): `https://solscan.io/account/Hg5wCc2RCuYNS21inM7zyqk89buyms4b76wTNcqGw1mH`

## Honest summary

This is a small, real, mostly-losing trading bot so far: 2 real wins out of
14 scored closes, and the 6 fully-confirmed AUTO-mode round-trips net
-0.0354 SOL. The point of this submission is not to claim the bot is
profitable — it currently is not — but to show a real, live, risk-gated
autonomous agent trading real money on Solana, with a transparent signal
stack that leans directly on CoinGecko's Onchain DEX & Pools API, and a
honest accounting of exactly how well (or not) it has done.

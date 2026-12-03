import { getTokenTopPool, getPoolHourlyOhlcv } from "./geckoterminal.js";
import { ATH } from "./constants.js";
import type { AthResult } from "./types.js";

/**
 * Price-action gate, built on CoinGecko's Onchain DEX & Pools API
 * (`geckoterminal.ts` — CoinGecko's own onchain data product, no key
 * required for these read endpoints): current price vs. the token's top
 * pool's all-time-high hourly close. Flags two shapes that look tradeable
 * but aren't: a "late zone" price near a high it never actually beats, and
 * a "dead runner" whose high is old and price has fallen well off it.
 *
 * Identical thresholds and logic to the real `athGate()`/`athDistance()`
 * running live in `~/.padre-bot/bot.mjs` (see ATH in constants.ts).
 */
export async function athGate(mint: string): Promise<AthResult> {
  const { priceUsd: price, poolId } = await getTokenTopPool(mint);
  if (!poolId || !(price > 0)) return { ok: false, reason: "no pool/price for ATH" };

  const rows = await getPoolHourlyOhlcv(poolId, ATH.candleLimit);
  if (!rows.length) return { ok: false, reason: "no OHLCV for ATH" };

  // The real bot (`bot.mjs`'s `athDistance()`) takes the ALL-TIME-HIGH as each
  // hourly candle's high, not its close — a genuine intra-hour spike counts.
  const athRow = rows.reduce((best, r) => (r.high > best.high ? r : best), rows[0]!);
  const ath = athRow.high;
  const ratio = price / ath;
  const athAgeH = (Date.now() / 1000 - athRow.timestampSec) / 3600;
  const seen = { ratioPct: Math.round(ratio * 100), athAgeH: Number(athAgeH.toFixed(1)) };

  if (price > ath) return { ok: true, fresh: true, ...seen };
  if (ratio >= ATH.lateRatio) return { ok: false, reason: `late zone, ${seen.ratioPct}% of ATH (no new high)`, ...seen };
  if (athAgeH > ATH.deadAfterH && ratio < ATH.deadRatio) {
    return { ok: false, reason: `dead runner: ATH ${seen.athAgeH}h old, price ${seen.ratioPct}% of it`, ...seen };
  }
  return { ok: true, ...seen };
}

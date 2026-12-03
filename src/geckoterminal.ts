import { fetchJson } from "./fetchJson.js";

/**
 * A small, dedicated client for CoinGecko's Onchain DEX & Pools API
 * (api.geckoterminal.com — CoinGecko's own onchain data product, no API
 * key required for these read endpoints). This is this hackathon's sponsor
 * API, and it is memetrader's real, live source for two of its real
 * trading signals:
 *
 * 1. `athGate.ts` calls `getTokenTopPool` + `getPoolHourlyOhlcv` to compute
 *    "how far is the current price from this pool's all-time high, and how
 *    old is that high" — the exact gate running in production in
 *    `~/.padre-bot/bot.mjs`'s `athDistance()`/`athGate()`.
 * 2. `getTrendingPools` is the same call memetrader's "runner" discovery
 *    path (`bot.mjs`'s `runnerRows()`) uses to find already-running tokens
 *    that a launch-only scanner would never see.
 *
 * Extracted into its own module (rather than left inline inside athGate,
 * as it is in the live bot) so this one dependency on CoinGecko's API
 * surface is easy to point a reviewer at, and easy to test on its own
 * against the real network — see `test/geckoterminal.live.test.ts`.
 */

const BASE = "https://api.geckoterminal.com/api/v2";

export interface TokenTopPool {
  priceUsd: number;
  poolId: string | null;
}

export interface OhlcvRow {
  timestampSec: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volumeUsd: number;
}

export interface TrendingPool {
  mint: string;
  symbol: string;
  priceChangeH1Pct: number;
  reserveUsd: number;
  fdvUsd: number;
  buysH1: number;
  sellsH1: number;
  volumeH1Usd: number;
}

/** GET /networks/solana/tokens/:mint — current USD price + the token's top pool id. */
export async function getTokenTopPool(mint: string): Promise<TokenTopPool> {
  const tok = await fetchJson(`${BASE}/networks/solana/tokens/${mint}`);
  const attrs = tok?.data?.attributes ?? {};
  const poolRef = tok?.data?.relationships?.top_pools?.data?.[0]?.id ?? null;
  return {
    priceUsd: Number(attrs.price_usd),
    poolId: poolRef ? String(poolRef).replace(/^solana_/, "") : null,
  };
}

/** GET /networks/solana/pools/:pool/ohlcv/hour — hourly candles for a pool, newest-first window. */
export async function getPoolHourlyOhlcv(poolAddress: string, limit = 200): Promise<OhlcvRow[]> {
  const c = await fetchJson(`${BASE}/networks/solana/pools/${poolAddress}/ohlcv/hour?limit=${limit}&currency=usd`);
  const rows: number[][] = c?.data?.attributes?.ohlcv_list ?? [];
  return rows
    .filter((r) => Number(r[2]) > 0)
    .map(([timestampSec, open, high, low, close, volumeUsd]) => ({
      timestampSec: Number(timestampSec),
      open: Number(open),
      high: Number(high),
      low: Number(low),
      close: Number(close),
      volumeUsd: Number(volumeUsd),
    }));
}

/** GET /networks/solana/trending_pools — liquidity-ranked, already-running pools (memetrader's "runner" source). */
export async function getTrendingPools(duration: "5m" | "1h" | "6h" | "24h" = "1h"): Promise<TrendingPool[]> {
  const d = await fetchJson(`${BASE}/networks/solana/trending_pools?duration=${duration}`);
  const rows = d?.data ?? [];
  return rows.map((p: any) => ({
    mint: String(p.relationships?.base_token?.data?.id ?? "").replace(/^solana_/, ""),
    symbol: String(p.attributes?.name ?? "").split(" / ")[0],
    priceChangeH1Pct: Number(p.attributes?.price_change_percentage?.h1) || 0,
    reserveUsd: Number(p.attributes?.reserve_in_usd) || 0,
    fdvUsd: Number(p.attributes?.fdv_usd) || Infinity,
    buysH1: p.attributes?.transactions?.h1?.buys ?? 0,
    sellsH1: p.attributes?.transactions?.h1?.sells ?? 0,
    volumeH1Usd: Number(p.attributes?.volume_usd?.h1) || 0,
  }));
}

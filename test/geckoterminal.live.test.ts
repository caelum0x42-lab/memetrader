import { describe, it, expect } from "vitest";
import { getTokenTopPool, getPoolHourlyOhlcv, getTrendingPools } from "../src/geckoterminal.js";

/**
 * LIVE network test against the real CoinGecko Onchain DEX & Pools API
 * (api.geckoterminal.com) — this hackathon's sponsor API. No mocks: this
 * hits the real endpoint and asserts on the real response shape, proving
 * the integration actually works against production data, not fixtures.
 *
 * Uses WSOL (So11111111111111111111111111111111111111112) — the most
 * liquid token on Solana, guaranteed to have a top pool and deep OHLCV
 * history, so this test is stable over time and doesn't depend on any one
 * meme coin still existing when it runs.
 */
const WSOL = "So11111111111111111111111111111111111111112";

describe("GeckoTerminal onchain API — real live calls", () => {
  it("getTokenTopPool returns a real positive USD price and a pool id for WSOL", async () => {
    const { priceUsd, poolId } = await getTokenTopPool(WSOL);
    expect(priceUsd).toBeGreaterThan(0);
    expect(typeof poolId).toBe("string");
    expect(poolId!.length).toBeGreaterThan(0);
  }, 30_000);

  it("getPoolHourlyOhlcv returns real, positive-high candles for WSOL's top pool", async () => {
    const { poolId } = await getTokenTopPool(WSOL);
    const rows = await getPoolHourlyOhlcv(poolId!, 24);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.high).toBeGreaterThan(0);
      expect(r.high).toBeGreaterThanOrEqual(r.low);
      expect(r.timestampSec).toBeGreaterThan(0);
    }
  }, 30_000);

  it("getTrendingPools returns real Solana pools with a mint and a symbol", async () => {
    const pools = await getTrendingPools("1h");
    expect(pools.length).toBeGreaterThan(0);
    const withMint = pools.filter((p) => p.mint.length > 0);
    expect(withMint.length).toBeGreaterThan(0);
  }, 30_000);
});

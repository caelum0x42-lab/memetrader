import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { evaluate } from "../src/evaluate.js";

const MINT = "TestMint111111111111111111111111111111111";
const CREATOR = "TestCreator11111111111111111111111111111";

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function cleanRugCheckReport() {
  return {
    risks: [],
    rugged: false,
    score_normalised: 10,
    markets: [{ lp: { lpLockedUSD: 1000, baseUSD: 0, lpLockedPct: 90 } }],
    tokenMeta: { mutable: false },
    token: { supply: 1_000_000 },
    creatorBalance: 0,
    topHolders: [],
    insiderNetworks: [],
    creator: CREATOR,
  };
}

function freshAthToken() {
  return {
    data: {
      attributes: { price_usd: "2.0" },
      relationships: { top_pools: { data: [{ id: "solana_poolAAA" }] } },
    },
  };
}

function freshAthOhlcv() {
  // [timestamp, open, high, low, close, volume] — close (index 2 per the
  // real bot's own reducer) below current price 2.0 everywhere => fresh high.
  const now = Math.floor(Date.now() / 1000);
  return { data: { attributes: { ohlcv_list: [[now - 3600, 1, 1.5, 0.9, 1.4, 100]] } } };
}

function socialPresent() {
  return { pairs: [{ info: { socials: [{ type: "twitter", url: "https://x.com/sometoken" }] } }] };
}

function socialAbsent() {
  return { pairs: [{ info: { socials: [] } }] };
}

function noLaunches() {
  return [];
}

type Routes = Record<string, unknown>;

function installFetchMock(routes: Routes) {
  const fetchMock = vi.fn(async (url: string) => {
    for (const [pattern, body] of Object.entries(routes)) {
      if (url.includes(pattern)) return jsonResponse(body);
    }
    throw new Error(`unmocked URL in test: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("evaluate", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("trusts a token with no risk signal across any check", async () => {
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialPresent(),
      "/tokens/": freshAthToken(),
      "/ohlcv/": freshAthOhlcv(),
      "frontend-api-v3.pump.fun": noLaunches(),
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("trust");
    expect(report.rugCheck.ok).toBe(true);
  });

  it("avoids a token RugCheck flags as a danger risk", async () => {
    installFetchMock({
      "api.rugcheck.xyz": { ...cleanRugCheckReport(), risks: [{ level: "danger", name: "freeze authority enabled" }] },
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("avoid");
    expect(report.reasons[0]).toContain("freeze authority enabled");
  });

  it("avoids a token with 3+ insider/bundler networks (hard skip threshold)", async () => {
    installFetchMock({
      "api.rugcheck.xyz": { ...cleanRugCheckReport(), insiderNetworks: ["a", "b", "c"] },
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("avoid");
    expect(report.reasons[0]).toContain("insider/bundler network");
  });

  it("flags caution (not avoid) for 1-2 insider networks, below the hard skip", async () => {
    installFetchMock({
      "api.rugcheck.xyz": { ...cleanRugCheckReport(), insiderNetworks: ["a"] },
      "api.dexscreener.com": socialPresent(),
      "/tokens/": freshAthToken(),
      "/ohlcv/": freshAthOhlcv(),
      "frontend-api-v3.pump.fun": noLaunches(),
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("caution");
    expect(report.reasons.join(" ")).toContain("1 insider/bundler network");
  });

  it("flags caution when no X/Twitter presence is listed", async () => {
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialAbsent(),
      "/tokens/": freshAthToken(),
      "/ohlcv/": freshAthOhlcv(),
      "frontend-api-v3.pump.fun": noLaunches(),
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("caution");
    expect(report.social.present).toBe(false);
  });

  it("avoids a late-zone price (near but never beating ATH)", async () => {
    const now = Math.floor(Date.now() / 1000);
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialPresent(),
      "/tokens/": { data: { attributes: { price_usd: "1.7" }, relationships: { top_pools: { data: [{ id: "solana_poolAAA" }] } } } },
      "/ohlcv/": { data: { attributes: { ohlcv_list: [[now - 3600, 1, 2.0, 0.9, 1.7, 100]] } } },
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("avoid");
    expect(report.reasons.join(" ")).toContain("late zone");
  });

  it("avoids a dead runner (old ATH, price well off it)", async () => {
    const old = Math.floor(Date.now() / 1000) - 3 * 3600;
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialPresent(),
      "/tokens/": { data: { attributes: { price_usd: "0.2" }, relationships: { top_pools: { data: [{ id: "solana_poolAAA" }] } } } },
      "/ohlcv/": { data: { attributes: { ohlcv_list: [[old, 1, 2.0, 0.9, 1.9, 100]] } } },
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("avoid");
    expect(report.reasons.join(" ")).toContain("dead runner");
  });

  it("avoids a serial-dev creator (>=10 launches in 24h)", async () => {
    const now = Date.now();
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialPresent(),
      "/tokens/": freshAthToken(),
      "/ohlcv/": freshAthOhlcv(),
      "frontend-api-v3.pump.fun": Array.from({ length: 12 }, (_, i) => ({
        created_timestamp: now - i * 60_000,
        complete: false,
      })),
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("avoid");
    expect(report.reasons.join(" ")).toContain("serial-dev pattern");
  });

  it("flags caution for an elevated but sub-threshold launch rate (5-9 in 24h)", async () => {
    const now = Date.now();
    installFetchMock({
      "api.rugcheck.xyz": cleanRugCheckReport(),
      "api.dexscreener.com": socialPresent(),
      "/tokens/": freshAthToken(),
      "/ohlcv/": freshAthOhlcv(),
      "frontend-api-v3.pump.fun": Array.from({ length: 6 }, (_, i) => ({
        created_timestamp: now - i * 60_000,
        complete: false,
      })),
    });
    const report = await evaluate(MINT);
    expect(report.verdict).toBe("caution");
    expect(report.reasons.join(" ")).toContain("elevated");
  });

  it("fails closed (throws, never reports trust) when every retry attempt errors", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );
    const pending = expect(evaluate(MINT)).rejects.toThrow();
    // 5 attempts, backoff capped at 20s each — fast-forward well past the worst case.
    await vi.advanceTimersByTimeAsync(120_000);
    await pending;
    vi.useRealTimers();
  });
});

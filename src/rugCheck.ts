import { fetchJson } from "./fetchJson.js";
import { RUG, INSIDER } from "./constants.js";
import type { RugCheckResult } from "./types.js";

/**
 * RugCheck's free report API (no key) for a Solana mint: danger-level risks,
 * normalised risk score, LP-lock percentage, mutable metadata, creator
 * balance share, insider holder share, and insider/bundler network count.
 */
export async function rugCheck(mint: string): Promise<RugCheckResult> {
  const r = await fetchJson(`https://api.rugcheck.xyz/v1/tokens/${mint}/report`);

  const danger = (r.risks ?? []).find((x: any) => x.level === "danger");
  if (danger) return { ok: false, reason: `danger: ${danger.name}` };
  if (r.rugged) return { ok: false, reason: "rugcheck rugged=true" };

  const scoreNormalised = r.score_normalised ?? 999;
  if (scoreNormalised > RUG.scoreMax) {
    return { ok: false, reason: `rug score ${scoreNormalised} > ${RUG.scoreMax}`, scoreNormalised };
  }

  const markets = r.markets ?? [];
  const primary = markets
    .slice()
    .sort(
      (a: any, b: any) =>
        (b.lp?.lpLockedUSD ?? 0) + (b.lp?.baseUSD ?? 0) - ((a.lp?.lpLockedUSD ?? 0) + (a.lp?.baseUSD ?? 0)),
    )[0];
  const lpLockedPct = primary?.lp?.lpLockedPct ?? 0;
  if (lpLockedPct < RUG.lpLockedMin) {
    return { ok: false, reason: `LP locked ${lpLockedPct.toFixed(1)}% < ${RUG.lpLockedMin}%`, lpLockedPct };
  }

  if (r.tokenMeta?.mutable) return { ok: false, reason: "mutable metadata" };

  const supply = Number(r.token?.supply ?? 0);
  const devPct = supply > 0 ? (Number(r.creatorBalance ?? 0) / supply) * 100 : 0;
  if (devPct > RUG.devBalMax) {
    return { ok: false, reason: `creator holds ${devPct.toFixed(1)}% > ${RUG.devBalMax}%`, devPct };
  }

  const insiderPct = (r.topHolders ?? [])
    .filter((h: any) => h.insider)
    .reduce((s: number, h: any) => s + (h.pct ?? 0), 0);
  if (insiderPct > RUG.insiderHoldMax) {
    return { ok: false, reason: `insider holders ${insiderPct.toFixed(1)}% > ${RUG.insiderHoldMax}%`, insiderPct };
  }

  const insiderNets = Array.isArray(r.insiderNetworks) ? r.insiderNetworks.length : 0;
  if (insiderNets >= INSIDER.skipAt) {
    return { ok: false, reason: `${insiderNets} insider/bundler network(s) >= ${INSIDER.skipAt}`, insiderNets };
  }

  return {
    ok: true,
    insiderNets,
    scoreNormalised,
    lpLockedPct: +lpLockedPct.toFixed(1),
    devPct: +devPct.toFixed(1),
    insiderPct: +insiderPct.toFixed(1),
    creator: r.creator,
  };
}

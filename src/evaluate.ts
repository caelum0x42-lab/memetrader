import { rugCheck } from "./rugCheck.js";
import { serialDevCheck } from "./serialDevCheck.js";
import { athGate } from "./athGate.js";
import { socialCheck } from "./socialCheck.js";
import { SERIAL_DEV } from "./constants.js";
import type { EvaluationReport, Verdict } from "./types.js";

/**
 * One read-only safety report for a Solana mint, combining four
 * independently-sourced signals (RugCheck, CoinGecko's onchain pool data,
 * pump.fun's creator history, DexScreener's social field) into a single
 * trust/caution/avoid verdict. This never trades, never holds a key, and
 * never recommends a size or an entry — it only reports what the signals
 * already say.
 */
export async function evaluate(mint: string): Promise<EvaluationReport> {
  const reasons: string[] = [];
  let verdict: Verdict = "trust";

  const rc = await rugCheck(mint);
  if (!rc.ok) {
    reasons.push(`rug check: ${rc.reason}`);
    return { mint, verdict: "avoid", reasons, rugCheck: rc, serialDev: null, ath: null, social: { present: false } };
  }
  if (rc.insiderNets && rc.insiderNets >= 1) {
    verdict = "caution";
    reasons.push(`${rc.insiderNets} insider/bundler network(s) detected (below the hard skip threshold)`);
  }

  const social = await socialCheck(mint);
  if (!social.present) {
    verdict = "caution";
    reasons.push("no X/Twitter presence listed on the primary pool");
  }

  const ath = await athGate(mint);
  if (!ath.ok) {
    reasons.push(`price action: ${ath.reason}`);
    return { mint, verdict: "avoid", reasons, rugCheck: rc, serialDev: null, ath, social };
  }

  let serialDev = null;
  if (rc.creator) {
    serialDev = await serialDevCheck(rc.creator);
    if (serialDev.launches24h >= SERIAL_DEV.skipAt) {
      reasons.push(`creator launched ${serialDev.launches24h} coins in 24h (serial-dev pattern)`);
      return { mint, verdict: "avoid", reasons, rugCheck: rc, serialDev, ath, social };
    }
    if (serialDev.launches24h >= SERIAL_DEV.halveAt) {
      verdict = "caution";
      reasons.push(`creator launched ${serialDev.launches24h} coins in 24h (elevated, below the hard skip threshold)`);
    }
  }

  if (reasons.length === 0) reasons.push("no risk signal fired across rug, social, price-action, or creator-history checks");
  return { mint, verdict, reasons, rugCheck: rc, serialDev, ath, social };
}

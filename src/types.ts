export interface RugCheckResult {
  ok: boolean;
  reason?: string;
  insiderNets?: number;
  scoreNormalised?: number;
  lpLockedPct?: number;
  devPct?: number;
  insiderPct?: number;
  creator?: string;
}

export interface SerialDevResult {
  launches24h: number;
  total: number;
  migrated: number;
  migratedRatio: number | null;
}

export interface AthResult {
  ok: boolean;
  reason?: string;
  ratioPct?: number;
  athAgeH?: number;
  fresh?: boolean;
}

export interface SocialResult {
  present: boolean;
  handle?: string;
}

export type Verdict = "trust" | "caution" | "avoid";

export interface EvaluationReport {
  mint: string;
  verdict: Verdict;
  reasons: string[];
  rugCheck: RugCheckResult;
  serialDev: SerialDevResult | null;
  ath: AthResult | null;
  social: SocialResult;
}

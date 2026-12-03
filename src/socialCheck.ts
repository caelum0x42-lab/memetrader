import { fetchJson } from "./fetchJson.js";
import type { SocialResult } from "./types.js";

/**
 * DexScreener's free, no-key token-info endpoint carries any X/Twitter
 * link a token's primary pool published. No account age or follower count
 * is available without a paid X API key, so this only reports presence.
 */
export async function socialCheck(mint: string): Promise<SocialResult> {
  const data = await fetchJson(`https://api.dexscreener.com/latest/dex/tokens/${mint}`);
  const pair = (data.pairs ?? [])[0];
  const social = pair?.info?.socials?.find((s: any) => s.type === "twitter" || s.type === "x");
  if (!social?.url) return { present: false };
  const handle = social.url
    .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "")
    .split(/[/?]/)[0]
    .toLowerCase();
  return handle ? { present: true, handle } : { present: false };
}

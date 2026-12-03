/**
 * Shared fetch helper: retries 429/5xx with full-jitter bounded backoff.
 * Any caller that exhausts retries throws — every check in this tool fails
 * closed (an API outage reports "unknown", never a false "safe").
 */
export async function fetchJson(url: string, opts: RequestInit = {}, maxAttempts = 5): Promise<any> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(url, opts);
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`HTTP ${res.status} from ${url}`);
      } else if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${url}`);
      } else {
        return await res.json();
      }
    } catch (e) {
      lastErr = e;
    }
    const backoffMs = Math.min(20_000, 2_000 * 2 ** attempt);
    await sleep(Math.random() * backoffMs);
  }
  throw lastErr instanceof Error ? lastErr : new Error(`fetchJson exhausted retries for ${url}`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

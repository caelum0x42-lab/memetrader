import { fetchJson } from "./fetchJson.js";
import { SERIAL_DEV } from "./constants.js";
import type { SerialDevResult } from "./types.js";

/**
 * pump.fun's public, no-key frontend-api-v3 lists every coin a wallet has
 * ever created. A wallet launching far more coins than it migrates to a
 * real market is farming creator-curve fees, not building a project.
 */
export async function serialDevCheck(creator: string): Promise<SerialDevResult> {
  const rows: any[] = await fetchJson(`https://frontend-api-v3.pump.fun/coins?creator=${creator}`);
  const now = Date.now();
  const launches24h = rows.filter((c) => now - c.created_timestamp < SERIAL_DEV.windowH * 3_600_000).length;
  const total = rows.length;
  const migrated = rows.filter((c) => c.complete).length;
  return {
    launches24h,
    total,
    migrated,
    migratedRatio: total > 0 ? Number((migrated / total).toFixed(3)) : null,
  };
}

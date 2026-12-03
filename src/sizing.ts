import { INSIDER, SERIAL_DEV } from "./constants.js";

/**
 * memetrader's real position-sizing rule, verbatim from the live bot
 * (`~/.padre-bot/bot.mjs`'s `newPositionSol()` — the single place size is
 * decided, so the manual-approval path and the unattended AUTO-mode path
 * can never size a trade differently). Two independent haircuts compose:
 * an insider/bundler-network haircut (RugCheck's transfer-link graph) and
 * a serial-launch haircut (pump.fun creator-history). Neither haircut
 * mutates the base trade size itself (`baseSol`), and a floor stops a
 * double haircut from shrinking a trade to unfillable dust.
 *
 * This file contains no keys, no wallet, and no network call — it is pure
 * arithmetic over the signals the other modules in this package already
 * compute.
 */
export function newPositionSol(baseSol: number, insiderNets = 0, serialLaunches24h = 0, floorSol = 0.01): number {
  let sol = baseSol;
  if (insiderNets >= INSIDER.halveMin) sol /= 2;
  if (serialLaunches24h >= SERIAL_DEV.halveAt) sol /= 2;
  return Math.max(floorSol, Number(sol.toFixed(4)));
}

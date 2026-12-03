import { describe, it, expect } from "vitest";
import { newPositionSol } from "../src/sizing.js";

describe("newPositionSol (real position-sizing rule from ~/.padre-bot/bot.mjs)", () => {
  it("keeps full size with 0 insider networks and a low launch rate", () => {
    expect(newPositionSol(0.05, 0, 0)).toBe(0.05);
  });

  it("halves size at 1-2 insider/bundler networks", () => {
    expect(newPositionSol(0.05, 1, 0)).toBe(0.025);
    expect(newPositionSol(0.05, 2, 0)).toBe(0.025);
  });

  it("halves size at 5-9 serial-dev launches/24h", () => {
    expect(newPositionSol(0.05, 0, 5)).toBe(0.025);
  });

  it("composes both haircuts (quarter size) when both fire", () => {
    expect(newPositionSol(0.05, 1, 5)).toBe(0.0125);
  });

  it("never drops below the floor even with both haircuts on a small base", () => {
    expect(newPositionSol(0.015, 1, 5)).toBe(0.01);
  });
});

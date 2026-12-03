#!/usr/bin/env node
import { evaluate } from "./evaluate.js";

const mint = process.argv[2];
if (!mint) {
  console.error("usage: tripwire <solana-mint-address>");
  process.exit(1);
}

evaluate(mint)
  .then((report) => {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.verdict === "avoid" ? 1 : 0);
  })
  .catch((err) => {
    console.error(`tripwire: could not evaluate ${mint} — ${err instanceof Error ? err.message : String(err)}`);
    process.exit(2);
  });

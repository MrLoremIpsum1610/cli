import { spawnSync } from "node:child_process";
import path from "node:path";

const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
const isVercel = process.env.VERCEL === "1";
const args = isVercel ? ["build"] : ["build", "--webpack"];

const result = spawnSync(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);

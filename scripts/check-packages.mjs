// Checks the packages exactly as npm would receive them (run after `pnpm build`):
// pnpm pack → publint --strict, no "workspace:" ranges left, README and LICENSE in the tarball.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const packages = ["core", "react", "vue", "svelte"].map((n) => `packages/${n}`);
const out = fs.mkdtempSync(path.join(os.tmpdir(), "cp-pack-"));
const bin = (name) => path.join(root, "node_modules", ".bin", name);
let failed = 0;

for (const dir of packages) {
  const before = new Set(fs.readdirSync(out));
  execFileSync("pnpm", ["pack", "--pack-destination", out], {
    cwd: path.join(root, dir),
    stdio: ["ignore", "ignore", "inherit"],
  });
  const tarball = path.join(
    out,
    fs.readdirSync(out).find((f) => !before.has(f)),
  );
  console.log(`\n=== ${dir} → ${path.basename(tarball)}`);
  try {
    execFileSync(bin("publint"), ["run", "--strict", tarball], { stdio: "inherit" });
  } catch {
    console.error(`✗ publint failed for ${dir}`);
    failed++;
  }
  const manifest = execFileSync("tar", ["-xzOf", tarball, "package/package.json"], { encoding: "utf8" });
  if (manifest.includes("workspace:")) {
    console.error(`✗ ${dir}: packed package.json still has a "workspace:" range`);
    failed++;
  }
  const files = new Set(
    execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .map((f) => f.replace(/^package\//, "")),
  );
  for (const required of ["README.md", "LICENSE"]) {
    if (!files.has(required)) {
      console.error(`✗ ${dir}: ${required} is not in the tarball`);
      failed++;
    }
  }
}
if (failed) process.exit(1);
console.log("\n✓ all packages OK");

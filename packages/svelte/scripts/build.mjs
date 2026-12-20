import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(pkgDir, "dist");

fs.rmSync(distDir, { recursive: true, force: true });
execFileSync("svelte-package", ["-i", "src/lib", "-o", "dist"], { cwd: pkgDir, stdio: "inherit" });
fs.copyFileSync(path.join(pkgDir, "../core/src/styles.css"), path.join(distDir, "styles.css"));

// Provide both `.d.svelte.ts` (for TypeScript node16/nodenext arbitrary-extension resolution)
// and `.svelte.d.ts` (for Svelte tooling).
const svelteDtsPath = path.join(distDir, "ColorPicker.svelte.d.ts");
if (fs.existsSync(svelteDtsPath)) {
  fs.copyFileSync(svelteDtsPath, path.join(distDir, "ColorPicker.d.svelte.ts"));
}

console.log("Built @blueheart0/color-picker-svelte");

// Checks that the repository is ready to release the current version.
//   node scripts/check-release.mjs                 versions match, CHANGELOG has a section
//   node scripts/check-release.mjs --release       also: the section is dated and the tag is new
//   node scripts/check-release.mjs --notes <file>  write the changelog section to <file>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const release = args.includes("--release");
const notesIndex = args.indexOf("--notes");
const notesFile = notesIndex >= 0 ? args[notesIndex + 1] : undefined;
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const errors = [];

const names = ["core", "react", "vue", "svelte"];
const pkgs = names.map((n) => JSON.parse(read(`packages/${n}/package.json`)));
const version = pkgs[0].version;
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) errors.push(`version "${version}" is not semver`);
for (const p of pkgs) {
  if (p.version !== version) errors.push(`versions differ: ${pkgs[0].name}@${version}, ${p.name}@${p.version}`);
  if (p.name !== pkgs[0].name && p.dependencies?.[pkgs[0].name] !== "workspace:*") {
    errors.push(`${p.name} must depend on ${pkgs[0].name} with "workspace:*"`);
  }
}

const badge = `>v${version}<`;
if (!read("apps/site/src/App.tsx").includes(badge)) {
  errors.push(`apps/site/src/App.tsx: version badge must contain "${badge}"`);
}
const heading = new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\] - (.+)$`, "m");
for (const file of ["CHANGELOG.md", "CHANGELOG.ko.md"]) {
  const match = read(file).match(heading);
  if (!match) errors.push(`${file} has no "## [${version}] - <date>" section`);
  else if (release && !/^\d{4}-\d{2}-\d{2}$/.test(match[1].trim())) {
    errors.push(`${file}: set the release date of ${version} (found "${match[1].trim()}")`);
  }
}
if (release) {
  const tag = `v${version}`;
  if (execFileSync("git", ["tag", "--list", tag], { cwd: root, encoding: "utf8" }).trim()) {
    errors.push(`tag ${tag} already exists: bump the version first`);
  }
}
if (notesFile) {
  const changelog = read("CHANGELOG.md");
  const start = changelog.search(heading);
  if (start >= 0) {
    const rest = changelog.slice(start).split("\n").slice(1).join("\n");
    const end = rest.search(/^## \[/m);
    fs.writeFileSync(notesFile, `${(end >= 0 ? rest.slice(0, end) : rest).trim()}\n`);
  }
}
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log(`✓ release check passed (${version})`);

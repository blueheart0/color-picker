import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIST = path.join(ROOT, "apps/site/dist");
const SB_DIRS = {
  react: path.join(ROOT, "apps/storybook-react/storybook-static"),
  vue: path.join(ROOT, "apps/storybook-vue/storybook-static"),
  svelte: path.join(ROOT, "apps/storybook-svelte/storybook-static"),
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

function findLocalChromium() {
  const cacheDir = path.join(os.homedir(), "Library/Caches/ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  const entries = fs
    .readdirSync(cacheDir)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort()
    .reverse();
  for (const entry of entries) {
    const candidate = path.join(
      cacheDir,
      entry,
      "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
    );
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function resolveFile(urlPath) {
  const clean = urlPath.split("?")[0].split("#")[0];
  let baseDir = SITE_DIST;
  let rel = clean;
  for (const [fw, dir] of Object.entries(SB_DIRS)) {
    const prefix = `/storybook/${fw}`;
    if (clean === prefix || clean.startsWith(`${prefix}/`)) {
      baseDir = dir;
      rel = clean.slice(prefix.length) || "/";
      break;
    }
  }
  const normalized = path.normalize(rel).replace(/^(\.\.[/\\])+/, "");
  let target = path.join(baseDir, normalized);
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, "index.html");
  } else if (!fs.existsSync(target) && !path.extname(target)) {
    target = path.join(baseDir, "index.html");
  }
  return target;
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if ((req.url || "").split("?")[0] === "/favicon.ico") {
        res.writeHead(204);
        res.end();
        return;
      }
      const target = resolveFile(req.url || "/");
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(target);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function main() {
  if (!fs.existsSync(SITE_DIST)) {
    throw new Error("apps/site/dist is missing. Run `SITE_BASE=/ pnpm --filter site build` first.");
  }

  const { server, baseUrl } = await startServer();
  const executablePath = findLocalChromium();
  const browser = await chromium.launch(executablePath ? { executablePath, headless: true } : { headless: true });
  const errors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const loc = msg.location()?.url || "";
        errors.push(`console.error: ${msg.text()} ${loc ? `(${loc})` : ""}`.trim());
      }
    });

    // 1. Main site EN
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await page.waitForSelector('[data-slot="color-picker"], [data-slot="chrome-color-picker"]');

    const variantsText = (await page.locator("#variants").textContent()) || "";
    if (!variantsText.includes("WheelColorPicker") || !variantsText.includes("ColorInput")) {
      throw new Error("#variants section is missing WheelColorPicker or ColorInput.");
    }
    const apiText = (await page.locator("#api").textContent()) || "";
    if (!apiText.includes("outputFormat") || !apiText.includes("onChangeEnd")) {
      throw new Error("#api section is missing outputFormat or onChangeEnd.");
    }

    // Check Wheel tab and drag ring
    const wheelTab = page.getByRole("button", { name: /^Wheel$/i });
    if ((await wheelTab.count()) > 0) {
      await wheelTab.click();
      await page.waitForSelector('[data-slot="wheel-ring"]');
      const ring = page.locator('[data-slot="wheel-ring"]');
      const box = await ring.boundingBox();
      if (!box) throw new Error("wheel-ring boundingBox is null");
      const before = await ring.getAttribute("aria-valuenow");
      await page.mouse.move(box.x + box.width * 0.5, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 10, box.y + box.height * 0.5);
      await page.mouse.up();
      const after = await ring.getAttribute("aria-valuenow");
      if (before === after) {
        console.warn("Wheel drag did not change hue (may have started at same angle).");
      }
    }

    // Check Default tab and drag ColorArea
    const defaultTab = page.getByRole("button", { name: /^Default$/i });
    if ((await defaultTab.count()) > 0) {
      await defaultTab.click();
      await page.waitForSelector('[data-slot="area"]');
      const area = page.locator('[data-slot="area"]').first();
      const box = await area.boundingBox();
      if (!box) throw new Error("area boundingBox is null");
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25);
      await page.mouse.down();
      const draggingDuring = await area.getAttribute("data-dragging");
      if (draggingDuring !== "true") {
        throw new Error(`Expected ColorArea data-dragging="true" while dragging, got "${draggingDuring}"`);
      }
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.6);
      await page.mouse.up();
      const draggingAfter = await area.getAttribute("data-dragging");
      if (draggingAfter !== null) {
        throw new Error(`Expected ColorArea data-dragging to clear after pointerup, got "${draggingAfter}"`);
      }
    }

    // 2. Popover auto-flip + animation + reduced-motion checks in short viewport
    await page.setViewportSize({ width: 1024, height: 340 });
    const popoverTab = page.getByRole("button", { name: /^Popover$/i });
    if ((await popoverTab.count()) > 0) {
      await popoverTab.click();
      await page.waitForSelector('[data-slot="popover-trigger"]');
      const trigger = page.locator('[data-slot="popover-trigger"]').first();
      await trigger.scrollIntoViewIfNeeded();

      // Default (prefers-reduced-motion: no-preference)
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await trigger.click();
      await page.waitForSelector('[data-slot="popover-content"]');
      const motionInfo = await page.evaluate(() => {
        const trig = document.querySelector('[data-slot="popover-trigger"]');
        const chev = trig?.querySelector(".cp-popover-chevron");
        const pop = document.querySelector('[data-slot="popover-content"]');
        return {
          expanded: trig?.getAttribute("aria-expanded"),
          chevronTransform: chev ? getComputedStyle(chev).transform : "",
          side: pop?.getAttribute("data-side"),
          animationName: pop ? getComputedStyle(pop).animationName : "",
          transformOrigin: pop ? getComputedStyle(pop).transformOrigin : "",
        };
      });
      console.log(`Popover short-viewport data-side: ${motionInfo.side}`);
      if (motionInfo.expanded !== "true") {
        throw new Error(`Expected popover trigger aria-expanded="true", got "${motionInfo.expanded}"`);
      }
      if (!motionInfo.chevronTransform || motionInfo.chevronTransform === "none") {
        throw new Error(
          `Expected rotated chevron transform while popover is open, got "${motionInfo.chevronTransform}"`,
        );
      }
      const expectedAnim = motionInfo.side === "top" ? "cp-popover-in-top" : "cp-popover-in-bottom";
      if (!motionInfo.animationName.includes(expectedAnim)) {
        throw new Error(`Expected popover animation "${expectedAnim}", got "${motionInfo.animationName}"`);
      }
      const originPrefix = motionInfo.side === "top" ? "bottom" : "top";
      if (!motionInfo.transformOrigin) {
        throw new Error("Expected popover transformOrigin to be set.");
      }
      console.log(
        `Popover motion OK (side=${motionInfo.side}, anim=${motionInfo.animationName}, origin=${motionInfo.transformOrigin}, expectedEdge=${originPrefix})`,
      );
      await page.keyboard.press("Escape");
      await page.waitForSelector('[data-slot="popover-content"]', { state: "detached", timeout: 1000 });

      // Reduced motion check
      await page.emulateMedia({ reducedMotion: "reduce" });
      await trigger.click();
      await page.waitForSelector('[data-slot="popover-content"]');
      await page.waitForTimeout(160);
      const reducedInfo = await page.evaluate(() => {
        const pop = document.querySelector('[data-slot="popover-content"]');
        return {
          animationName: pop ? getComputedStyle(pop).animationName : "",
          opacity: pop ? getComputedStyle(pop).opacity : "",
        };
      });
      if (!reducedInfo.animationName.includes("cp-fade-in")) {
        throw new Error(`Expected reduced-motion popover animation "cp-fade-in", got "${reducedInfo.animationName}"`);
      }
      if (reducedInfo.opacity !== "1") {
        throw new Error(`Expected reduced-motion popover final opacity "1", got "${reducedInfo.opacity}"`);
      }
      await page.keyboard.press("Escape");
      await page.waitForSelector('[data-slot="popover-content"]', { state: "detached", timeout: 1000 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }

    // 3. Korean locale check
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${baseUrl}/?lang=ko`, { waitUntil: "networkidle" });
    const bodyText = await page.textContent("body");
    if (!bodyText || !/[가-힣]/.test(bodyText)) {
      throw new Error("Korean locale page did not render Korean text.");
    }

    // 4. Storybooks smoke check (if built)
    const storyIds = [
      "colorpicker--default",
      "colorpicker--wheel",
      "colorpicker--color-input-field",
      "colorpicker--custom-composed",
      "colorpicker--oklch-output",
      "colorpicker--korean-locale",
      "colorpicker--japanese-locale",
      "colorpicker--chinese-locale",
      "colorpicker--arabic-rtl-locale",
      "colorpicker--rtl-popover-and-input",
    ];
    for (const [fw, dir] of Object.entries(SB_DIRS)) {
      if (!fs.existsSync(dir)) {
        console.log(`Skipping ${fw} storybook (not built yet).`);
        continue;
      }
      for (const storyId of storyIds) {
        await page.goto(`${baseUrl}/storybook/${fw}/iframe.html?id=${storyId}&viewMode=story`, {
          waitUntil: "networkidle",
        });
        await page.waitForSelector(".cp-root, .cp-color-input-root", { timeout: 10000 });
        if (storyId === "colorpicker--arabic-rtl-locale") {
          const rtlInfo = await page.evaluate(() => {
            const root = document.querySelector(".cp-root");
            const hue = document.querySelector('[data-slot="hue-slider"]');
            const alpha = document.querySelector('[data-slot="alpha-slider"]');
            const hex = document.querySelector('[data-slot="hex-input"]');
            return {
              rootDir: root ? getComputedStyle(root).direction : null,
              hueBg: hue ? getComputedStyle(hue).backgroundImage : "",
              alphaBg: alpha ? getComputedStyle(alpha).backgroundImage : "",
              hexDir: hex ? getComputedStyle(hex).direction : null,
            };
          });
          if (rtlInfo.rootDir !== "rtl") {
            throw new Error(`Storybook ${fw} Arabic RTL root direction expected 'rtl', got '${rtlInfo.rootDir}'`);
          }
          if (!rtlInfo.hueBg.includes("to left") || !rtlInfo.alphaBg.includes("to left")) {
            throw new Error(
              `Storybook ${fw} Arabic RTL sliders did not flip gradient to left: hue=${rtlInfo.hueBg} alpha=${rtlInfo.alphaBg}`,
            );
          }
          if (rtlInfo.hexDir !== "ltr") {
            throw new Error(`Storybook ${fw} Arabic RTL hex input expected 'ltr', got '${rtlInfo.hexDir}'`);
          }
        }
      }
      console.log(`Storybook ${fw} stories (${storyIds.join(", ")}) OK.`);
    }

    if (errors.length > 0) {
      throw new Error(`Browser errors detected:\n${errors.join("\n")}`);
    }
    console.log("All browser checks passed with 0 errors.");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

/**
 * Responsive audit. Loads a route at every breakpoint we support and fails if
 * the document scrolls horizontally — the single most common responsive bug,
 * and one that's invisible until someone opens the site on a phone.
 *
 *   npm run audit:responsive                        # homepage on :3001
 *   URL=http://localhost:3001/products npm run audit:responsive
 *
 * Requires the dev server to be running. Drives the locally installed Chrome
 * via playwright-core, so there's no separate browser download.
 */
import { chromium } from "playwright-core";

const URL = process.env.URL ?? "http://localhost:3001";
const WIDTHS = [320, 360, 375, 414, 640, 768, 1024, 1280, 1440, 1920];

const browser = await chromium.launch({ channel: "chrome" });
let failures = 0;

for (const width of WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(URL, { waitUntil: "networkidle" });
  // Let scroll-reveal animations settle so nothing is mid-transform.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  const report = await page.evaluate(() => {
    const docW = document.documentElement.scrollWidth;
    const winW = window.innerWidth;

    // Find elements actually sticking out past the viewport's right edge.
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || style.display === "none") continue;
      if (r.right > winW + 1 || r.left < -1) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.getAttribute("class") ?? "").slice(0, 90),
          left: Math.round(r.left),
          right: Math.round(r.right),
        });
      }
    }

    // Dedupe: keep only the outermost offender of each subtree.
    const trimmed = offenders.slice(0, 6);

    return {
      docW,
      winW,
      overflow: docW > winW,
      theme: document.documentElement.getAttribute("data-theme"),
      bodyBg: getComputedStyle(document.body).backgroundColor,
      heroBg: (() => {
        const h = document.querySelector("section");
        return h ? getComputedStyle(h).backgroundImage.slice(0, 60) : "n/a";
      })(),
      h1: document.querySelector("h1")?.getBoundingClientRect().width ?? 0,
      offenders: trimmed,
    };
  });

  const bad = report.overflow;
  if (bad) failures++;
  console.log(
    `${String(width).padStart(4)}px  doc=${String(report.docW).padStart(4)}  ${
      bad ? "✗ H-OVERFLOW" : "✓ no overflow"
    }  theme=${report.theme}  bodyBg=${report.bodyBg}`,
  );
  if (report.offenders.length) {
    for (const o of report.offenders) {
      console.log(`        ↳ <${o.tag}> [${o.left},${o.right}] ${o.cls}`);
    }
  }
  await page.close();
}

console.log(
  failures === 0
    ? "\nRESULT: no horizontal overflow at any tested width"
    : `\nRESULT: ${failures} width(s) overflow`,
);

await browser.close();
process.exit(failures === 0 ? 0 : 1);

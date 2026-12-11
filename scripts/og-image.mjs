// Dựng ảnh chia sẻ mặc định public/og-default.png (1200×630) từ HTML, chụp bằng Chrome của Playwright.
// Ảnh tĩnh, commit vào repo: build không phụ thuộc mạng hay font tải về. Chạy lại khi đổi chữ ở content/og-image.ts
// hoặc đổi logo: npm run og-image
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
// Node 24 tự bỏ kiểu của file .ts khi import (cần ghi đuôi .ts).
import { OG_IMAGE } from "../content/og-image.ts";

const ROOT = join(import.meta.dirname, "..");
const WIDTH = 1200;
const HEIGHT = 630;

/** @param {string} text */
const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

const wordmark = readFileSync(join(ROOT, "public/assets/ultravel-wordmark-reverse.svg"), "utf8");
const palm = readFileSync(join(ROOT, "public/assets/coconut-tree.webp")).toString("base64");

// Màu theo styles/tokens.css: Ultravel Navy #07327D, Journey Orange #FF8A00, Soft Cloud #F3F7FC.
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: ${String(WIDTH)}px; height: ${String(HEIGHT)}px; overflow: hidden; position: relative;
    background: linear-gradient(135deg, #07327D 0%, #0A2A63 100%); color: #F3F7FC;
    font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; padding: 72px 80px; }
  .logo svg { width: 300px; height: auto; display: block; }
  .eyebrow { margin-top: 64px; color: #FF8A00; font-size: 28px; font-weight: 700; letter-spacing: 0.08em;
    text-transform: uppercase; }
  .text { width: 640px; }
  h1 { margin-top: 16px; font-size: 56px; line-height: 1.1; font-weight: 800; letter-spacing: -0.02em; }
  p { margin-top: 24px; font-size: 26px; line-height: 1.4; opacity: 0.85; }
  .bar { position: absolute; left: 80px; bottom: 56px; width: 120px; height: 8px; border-radius: 4px;
    background: #FF8A00; }
  /* Ảnh là ảnh chụp nguyên khung: đặt thành khung riêng bên phải, không đè lên chữ. */
  .palm { position: absolute; top: 0; right: 0; width: 400px; height: 100%; object-fit: cover; }
  .fade { position: absolute; top: 0; right: 320px; width: 80px; height: 100%;
    background: linear-gradient(90deg, #0A2A63, rgba(10, 42, 99, 0)); }
</style></head><body>
  <img class="palm" src="data:image/webp;base64,${palm}" alt="">
  <div class="fade"></div>
  <div class="text">
    <div class="logo">${wordmark}</div>
    <div class="eyebrow">${escapeHtml(OG_IMAGE.eyebrow)}</div>
    <h1>${escapeHtml(OG_IMAGE.headline)}</h1>
    <p>${escapeHtml(OG_IMAGE.sub)}</p>
  </div>
  <div class="bar"></div>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  await page.setContent(html, { waitUntil: "load" });
  await page.screenshot({ path: join(ROOT, "public/og-default.png"), type: "png" });
} finally {
  await browser.close();
}
console.log("Đã dựng public/og-default.png");

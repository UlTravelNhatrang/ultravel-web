import { expect, test } from "@playwright/test";

// SEO trên bản build (docs/stack/quy-chuan-seo.md mục 9): canonical, JSON-LD, robots, sitemap, llms.txt, noindex.

test("trang chủ có canonical, description và JSON-LD hợp lệ", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  // JSON.parse ném lỗi nếu JSON-LD hỏng.
  for (const text of scripts) expect(() => JSON.parse(text) as unknown).not.toThrow();
  const all = scripts.join("\n");
  expect(all).toContain('"@type":"Organization"');
  expect(all).toContain('"@type":"WebSite"');
});

test("metadata nằm trong <head> kể cả với bot không chạy JS", async ({ request }) => {
  const response = await request.get("/cam-nang", { headers: { "User-Agent": "GPTBot/1.0" } });
  const html = await response.text();
  const head = html.slice(0, html.indexOf("</head>"));
  expect(head).toContain("<title>");
  expect(head).toContain('rel="canonical"');
});

test("robots.txt cho phép bot AI và chỉ tới sitemap", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  expect(text).toContain("User-Agent: GPTBot");
  expect(text).toContain("User-Agent: ClaudeBot");
  expect(text).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
});

test("sitemap có bài viết và review, không có trang mỏng", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/cam-nang/lich-trinh-nha-trang-3-ngay-2-dem</loc>");
  expect(xml).toContain("/nha-trang/uong-gi/song-xanh-cafe</loc>");
  expect(xml).not.toContain("/cam-nang/diem-den/sa-pa</loc>");
});

test("llms.txt là Markdown có tóm tắt và link", async ({ request }) => {
  const response = await request.get("/llms.txt");
  expect(response.headers()["content-type"]).toContain("text/markdown");
  const text = await response.text();
  expect(text.startsWith("# Ultravel")).toBe(true);
  expect(text).toMatch(/- \[.+\]\(https?:\/\/.+\)/);
});

test("điểm đến chưa có bài là noindex", async ({ page }) => {
  await page.goto("/cam-nang/diem-den/sa-pa");
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("trang nhà hàng mở được và có đúng một h1", async ({ page }) => {
  const response = await page.goto("/nha-hang");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
});

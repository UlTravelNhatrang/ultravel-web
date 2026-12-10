import { expect, test } from "@playwright/test";

// Header bảo mật (lib/security-headers.ts) có mặt trên bản build, và trang không vi phạm CSP: thêm dịch vụ ngoài
// (script, iframe, API) mà quên khai báo host thì test này đỏ.
const PAGES = [
  "/",
  "/cam-nang",
  "/cam-nang/lich-trinh-nha-trang-3-ngay-2-dem",
  "/nha-trang/uong-gi/song-xanh-cafe",
  "/nha-hang",
  "/marketing-du-lich",
];

test("trang có header bảo mật, không có X-Powered-By", async ({ page }) => {
  const response = await page.goto("/");
  const headers = response?.headers() ?? {};
  expect(headers["content-security-policy"]).toContain("object-src 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

for (const path of PAGES) {
  test(`không vi phạm CSP: ${path}`, async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy")) violations.push(message.text());
    });
    await page.goto(path);
    // Không chờ "networkidle": Next tải trước các link liên tục nên mạng không bao giờ rảnh hẳn.
    await page.waitForLoadState("load");
    expect(violations).toEqual([]);
  });
}

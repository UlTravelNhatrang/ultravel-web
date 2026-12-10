import { expect, test } from "@playwright/test";

// Form audit B2B (/marketing-du-lich) và form nhận tin (chân trang) gửi tới ultravel-api. API giả bằng page.route
// (FAKE_API_URL như lead-form.spec.ts).
const FAKE_API_URL = "http://localhost:3199";
const B2B_PAGE = "/marketing-du-lich";

test("form audit gửi đúng khóa dịch vụ và ngân sách, báo cảm ơn", async ({ page }) => {
  let body: unknown;
  await page.route(`${FAKE_API_URL}/audit-requests`, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 201, contentType: "application/json", body: '{"id":1}' });
  });
  await page.goto(B2B_PAGE);
  const form = page.getByRole("form", { name: "Đăng ký audit miễn phí" });
  await form.getByLabel("Họ tên").fill("Trần Bình");
  await form.getByLabel("Điện thoại / Zalo").fill("0905 123 456");
  await form.getByLabel("Cơ sở hoặc link Google Maps").fill("Quán Biển Xanh");
  await form.getByText("SEO", { exact: true }).click();
  await form.getByText("Ấn phẩm", { exact: true }).click();
  await form.getByText("Trên 15 triệu", { exact: true }).click();
  await form.getByRole("button", { name: /Gửi yêu cầu audit/ }).click();

  await expect(page.getByText("Cảm ơn Trần Bình.")).toBeVisible();
  expect(body).toEqual({
    name: "Trần Bình",
    phone: "0905 123 456",
    business: "Quán Biển Xanh",
    services: ["seo", "print"],
    budget: "over-15m",
  });
});

test("form audit: ô sai thì không gọi API; API lỗi thì báo, không cảm ơn giả", async ({ page }) => {
  let calls = 0;
  await page.route(`${FAKE_API_URL}/audit-requests`, async (route) => {
    calls += 1;
    await route.fulfill({ status: 429, body: "{}" });
  });
  await page.goto(B2B_PAGE);
  const form = page.getByRole("form", { name: "Đăng ký audit miễn phí" });
  await form.getByRole("button", { name: /Gửi yêu cầu audit/ }).click();
  await expect(form.getByText("Vui lòng nhập họ tên.")).toBeVisible();
  expect(calls).toBe(0);

  await form.getByLabel("Họ tên").fill("Trần Bình");
  await form.getByLabel("Điện thoại / Zalo").fill("0905123456");
  await form.getByLabel("Cơ sở hoặc link Google Maps").fill("Quán A");
  await form.getByRole("button", { name: /Gửi yêu cầu audit/ }).click();
  await expect(form.getByText("gửi nhiều lần")).toBeVisible();
  await expect(page.getByText("Đã nhận yêu cầu")).toBeHidden();
  expect(calls).toBe(1);
});

test("form nhận tin: gửi liên hệ, 204 là đã đăng ký", async ({ page }) => {
  let body: unknown;
  await page.route(`${FAKE_API_URL}/subscribers`, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 204 });
  });
  await page.goto("/");
  await page.locator("#ft-contact").fill("khach@vi-du.vn");
  await page.locator(".ft-news").getByRole("button").click();
  await expect(page.getByText("Đã đăng ký.")).toBeVisible();
  expect(body).toEqual({ contact: "khach@vi-du.vn" });
});

test("form nhận tin: câu lỗi của API (400) và lỗi mạng đều hiện, không báo đã đăng ký", async ({ page }) => {
  await page.route(`${FAKE_API_URL}/subscribers`, (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: '{"error":"Email hoặc số Zalo không hợp lệ."}',
    }),
  );
  await page.goto("/");
  await page.locator("#ft-contact").fill("a@b.c");
  await page.locator(".ft-news").getByRole("button").click();
  await expect(page.locator("#ft-news-err")).toHaveText("Email hoặc số Zalo không hợp lệ.");

  await page.unroute(`${FAKE_API_URL}/subscribers`);
  await page.route(`${FAKE_API_URL}/subscribers`, (route) => route.abort("connectionrefused"));
  await page.locator("#ft-contact").fill("khach@vi-du.vn");
  await page.locator(".ft-news").getByRole("button").click();
  await expect(page.locator("#ft-news-err")).toContainText("Chưa gửi được");
  await expect(page.getByText("Đã đăng ký.")).toBeHidden();
});

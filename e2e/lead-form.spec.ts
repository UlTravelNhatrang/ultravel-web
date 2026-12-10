import { expect, test, type Page } from "@playwright/test";

// Form tư vấn gửi tới ultravel-api. API được giả bằng page.route (địa chỉ đặt trong playwright.config.ts), nên test
// kiểm đúng phía web: gửi đúng dữ liệu, hiện đúng câu theo từng phản hồi, CSP cho phép gọi API.
const FAKE_API_URL = "http://localhost:3199";
const POST_WITH_FORM = "/cam-nang/lich-trinh-nha-trang-3-ngay-2-dem";

async function fillForm(page: Page) {
  const form = page.locator("#leadForm");
  await form.getByLabel("Họ tên").fill("Nguyễn An");
  await form.getByLabel("Email hoặc số Zalo").fill("0901234567");
  return form;
}

test("gửi thành công: đúng dữ liệu, báo đã nhận, khóa form", async ({ page }) => {
  let body: unknown;
  await page.route(`${FAKE_API_URL}/leads`, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 201, contentType: "application/json", body: '{"id":1}' });
  });
  await page.goto(POST_WITH_FORM);
  const form = await fillForm(page);
  await form.getByRole("button").click();

  await expect(form.getByRole("status")).toContainText("Đã nhận thông tin");
  expect(body).toEqual({ name: "Nguyễn An", contact: "0901234567", destination: "nha-trang" });
  await expect(form.getByRole("button")).toBeDisabled();
});

test("ô trống thì không gọi API", async ({ page }) => {
  let called = false;
  await page.route(`${FAKE_API_URL}/leads`, async (route) => {
    called = true;
    await route.fulfill({ status: 201, body: "{}" });
  });
  await page.goto(POST_WITH_FORM);
  const form = page.locator("#leadForm");
  await form.getByRole("button").click();
  await expect(form.getByText("Vui lòng nhập họ tên.")).toBeVisible();
  expect(called).toBe(false);
});

test("API báo dữ liệu sai thì hiện nguyên câu lỗi, cho sửa và gửi lại", async ({ page }) => {
  await page.route(`${FAKE_API_URL}/leads`, (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: '{"error":"Email hoặc số Zalo không hợp lệ."}',
    }),
  );
  await page.goto(POST_WITH_FORM);
  const form = await fillForm(page);
  await form.getByRole("button").click();
  await expect(form.getByRole("alert")).toHaveText("Email hoặc số Zalo không hợp lệ.");
  await expect(form.getByRole("button")).toBeEnabled();
});

test("gửi quá nhiều lần (429) và mất kết nối đều báo chưa gửi được, không báo thành công", async ({ page }) => {
  await page.route(`${FAKE_API_URL}/leads`, (route) => route.fulfill({ status: 429, body: "{}" }));
  await page.goto(POST_WITH_FORM);
  const form = await fillForm(page);
  await form.getByRole("button").click();
  await expect(form.getByRole("alert")).toContainText("gửi nhiều lần");

  await page.unroute(`${FAKE_API_URL}/leads`);
  await page.route(`${FAKE_API_URL}/leads`, (route) => route.abort("connectionrefused"));
  await form.getByRole("button").click();
  await expect(form.getByRole("alert")).toContainText("Chưa gửi được");
  await expect(form.getByText("Đã nhận thông tin")).toBeHidden();
});

import { expect, test, type Page } from "@playwright/test";

// Form "Viết đánh giá" ở trang địa điểm gửi tới ultravel-api (POST /reviews). API giả bằng page.route (FAKE_API_URL
// như lead-form.spec.ts).
const FAKE_API_URL = "http://localhost:3199";
const PLACE = "/nha-trang/uong-gi/song-xanh-cafe";
const BODY = "Cà phê muối ngon, view sông đẹp.";

async function openDialog(page: Page) {
  await page.goto(PLACE);
  await page.locator("[data-open-review]").first().click();
  return page.getByRole("dialog");
}

test("gửi đúng đường dẫn trang, số sao, mã đi cùng; báo đã nhận", async ({ page }) => {
  let body: unknown;
  await page.route(`${FAKE_API_URL}/reviews`, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 201, contentType: "application/json", body: '{"id":1}' });
  });
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "4 sao" }).click();
  await dialog.getByLabel("Tên hiển thị").fill("Lan");
  await dialog.getByLabel("Bạn đi cùng").selectOption({ label: "Nhóm bạn" });
  await dialog.getByLabel("Trải nghiệm của bạn").fill(BODY);
  await dialog.getByRole("button", { name: "Gửi đánh giá" }).click();

  await expect(dialog.getByRole("status")).toContainText("Đã nhận đánh giá");
  expect(body).toEqual({ place: PLACE, stars: 4, name: "Lan", traveller: "friends", body: BODY });
});

test("thiếu sao hoặc nội dung ngắn thì không gọi API", async ({ page }) => {
  let called = false;
  await page.route(`${FAKE_API_URL}/reviews`, async (route) => {
    called = true;
    await route.fulfill({ status: 201, body: "{}" });
  });
  const dialog = await openDialog(page);
  await dialog.getByLabel("Tên hiển thị").fill("Lan");
  await dialog.getByLabel("Trải nghiệm của bạn").fill("ngắn");
  await dialog.getByRole("button", { name: "Gửi đánh giá" }).click();
  await expect(dialog.getByText("Chọn số sao trước khi gửi.")).toBeVisible();
  await expect(dialog.getByText("Viết ít nhất 20 ký tự.")).toBeVisible();
  expect(called).toBe(false);
});

test("API báo lỗi (400, 429, mất mạng) thì hiện câu lỗi, không báo đã nhận", async ({ page }) => {
  await page.route(`${FAKE_API_URL}/reviews`, (route) =>
    route.fulfill({ status: 400, contentType: "application/json", body: '{"error":"Chọn từ 1 đến 5 sao."}' }),
  );
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "5 sao" }).click();
  await dialog.getByLabel("Tên hiển thị").fill("Lan");
  await dialog.getByLabel("Trải nghiệm của bạn").fill(BODY);
  const send = dialog.getByRole("button", { name: "Gửi đánh giá" });
  await send.click();
  await expect(dialog.getByRole("alert")).toHaveText("Chọn từ 1 đến 5 sao.");

  await page.unroute(`${FAKE_API_URL}/reviews`);
  await page.route(`${FAKE_API_URL}/reviews`, (route) => route.fulfill({ status: 429, body: "{}" }));
  await send.click();
  await expect(dialog.getByRole("alert")).toContainText("gửi nhiều lần");

  await page.unroute(`${FAKE_API_URL}/reviews`);
  await page.route(`${FAKE_API_URL}/reviews`, (route) => route.abort("connectionrefused"));
  await send.click();
  await expect(dialog.getByRole("alert")).toContainText("Chưa gửi được");
  await expect(dialog.getByText("Đã nhận đánh giá")).toBeHidden();
});

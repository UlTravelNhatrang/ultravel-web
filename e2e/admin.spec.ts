import { expect, test, type Page } from "@playwright/test";

// Trang /admin gọi các route admin của ultravel-api. API giả bằng page.route (FAKE_API_URL như lead-form.spec.ts).
const FAKE_API_URL = "http://localhost:3199";
const KEY = "khoa-admin-gia-dung-cho-e2e-0123456789";

const LEADS = [
  {
    id: 7,
    name: "Nguyễn An",
    contact: "0901234567",
    contact_kind: "phone",
    destination: "da-lat",
    created_at: 1_796_878_800,
  },
];
const AUDITS = [
  {
    id: 3,
    name: "Trần Bình",
    phone: "0905123456",
    business: "Quán Biển Xanh",
    services: ["seo", "maps"],
    budget: "over-15m",
    created_at: 1_796_878_800,
  },
];

const REVIEWS = [
  {
    id: 4,
    place: "/nha-trang/uong-gi/song-xanh-cafe",
    stars: 4,
    name: "Lan",
    traveller: "friends",
    // Nội dung khách gõ có thẻ HTML: phải hiện thành chữ, không thành phần tử.
    body: "Ngon.\n<b>Sẽ quay lại</b>",
    created_at: 1_796_878_800,
  },
];

/** API giả: đúng khóa thì trả dữ liệu, sai khóa 401. Ghi lại header Authorization đã nhận. */
async function fakeApi(page: Page, seen: string[] = [], reviews: object[] = REVIEWS) {
  await page.route(`${FAKE_API_URL}/admin/**`, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204 });
    const auth = (await request.headerValue("authorization")) ?? "";
    seen.push(auth);
    if (auth !== `Bearer ${KEY}`) {
      return route.fulfill({ status: 401, contentType: "application/json", body: '{"error":"unauthorized"}' });
    }
    const path = new URL(request.url()).pathname;
    if (request.method() === "DELETE") {
      const id = Number(path.split("/").at(-1));
      const index = reviews.findIndex((r) => "id" in r && r.id === id);
      if (index === -1) return route.fulfill({ status: 404, contentType: "application/json", body: "{}" });
      reviews.splice(index, 1);
      return route.fulfill({ status: 204 });
    }
    const body =
      path === "/admin/leads"
        ? LEADS
        : path === "/admin/audit-requests"
          ? AUDITS
          : path === "/admin/subscribers"
            ? []
            : path === "/admin/reviews"
              ? reviews
              : {};
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
}

async function login(page: Page, key: string) {
  await page.goto("/admin");
  await page.getByLabel("Khóa admin").fill(key);
  await page.getByRole("button", { name: "Vào" }).click();
}

test("trang admin không cho index", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("sai khóa thì báo và quay về ô nhập khóa", async ({ page }) => {
  await fakeApi(page);
  await login(page, "sai-khoa");
  // Next có sẵn một vùng role="alert" (route announcer): tìm theo chữ.
  await expect(page.getByText("Khóa không đúng.")).toBeVisible();
  await expect(page.getByLabel("Khóa admin")).toBeVisible();
});

test("đúng khóa thì xem được ba danh sách, khóa gửi qua Authorization", async ({ page }) => {
  const seen: string[] = [];
  await fakeApi(page, seen);
  await login(page, KEY);

  await expect(page.getByRole("cell", { name: "Nguyễn An" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Đà Lạt" })).toBeVisible();
  expect(seen).toContain(`Bearer ${KEY}`);

  await page.getByRole("button", { name: "Yêu cầu audit B2B" }).click();
  await expect(page.getByRole("cell", { name: "Quán Biển Xanh" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "SEO, Maps" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Trên 15 triệu" })).toBeVisible();

  await page.getByRole("button", { name: "Đăng ký nhận tin" }).click();
  await expect(page.getByText("Chưa có dữ liệu.")).toBeVisible();
});

test("khóa không được lưu: tải lại trang là phải nhập lại", async ({ page }) => {
  await fakeApi(page);
  await login(page, KEY);
  await expect(page.getByRole("cell", { name: "Nguyễn An" })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Khóa admin")).toBeVisible();
  const stored = await page.evaluate(() =>
    [localStorage, sessionStorage].flatMap((store) => Object.keys(store).map((k) => store.getItem(k) ?? "")),
  );
  expect(stored.join("\n")).not.toContain(KEY);
});

test("xóa theo yêu cầu: hỏi xác nhận, gửi đúng liên hệ, báo số dòng đã xóa", async ({ page }) => {
  await fakeApi(page);
  let body: unknown;
  await page.route(`${FAKE_API_URL}/admin/erasures`, async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204 });
    body = route.request().postDataJSON();
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"leads":1,"audit_requests":0,"subscribers":1}',
    });
  });
  await login(page, KEY);
  await expect(page.getByRole("cell", { name: "Nguyễn An" })).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByLabel("Email hoặc số điện thoại của khách").fill("0901234567");
  await page.getByRole("button", { name: "Xóa dữ liệu" }).click();

  await expect(page.getByText("Đã xóa 2 dòng.")).toBeVisible();
  // Danh sách được tải lại sau khi xóa.
  await expect(page.getByRole("cell", { name: "Nguyễn An" })).toBeVisible();
  expect(body).toEqual({ contact: "0901234567" });
});

test("bấm hủy ở hộp xác nhận thì không gọi API", async ({ page }) => {
  await fakeApi(page);
  let called = false;
  await page.route(`${FAKE_API_URL}/admin/erasures`, async (route) => {
    called = true;
    await route.fulfill({ status: 200, body: "{}" });
  });
  await login(page, KEY);
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByLabel("Email hoặc số điện thoại của khách").fill("0901234567");
  await page.getByRole("button", { name: "Xóa dữ liệu" }).click();
  await expect(page.getByLabel("Email hoặc số điện thoại của khách")).toHaveValue("0901234567");
  expect(called).toBe(false);
});

test("tab đánh giá chờ duyệt: hiện nhãn đi cùng, nội dung dạng chữ thuần", async ({ page }) => {
  await fakeApi(page);
  await login(page, KEY);
  await page.getByRole("button", { name: "Đánh giá chờ duyệt" }).click();
  const row = page.getByRole("row", { name: /Lan/ });
  await expect(row).toContainText("/nha-trang/uong-gi/song-xanh-cafe");
  await expect(row).toContainText("Nhóm bạn");
  await expect(row).toContainText("<b>Sẽ quay lại</b>");
  await expect(row.locator("b")).toHaveCount(0);
});

test("xóa một đánh giá: hỏi xác nhận, gửi DELETE đúng mã, danh sách tải lại; bấm hủy thì không xóa", async ({
  page,
}) => {
  // Bản sao riêng: API giả xóa phần tử khỏi mảng này.
  const reviews = [...REVIEWS, { ...REVIEWS[0], id: 9, name: "Minh" }];
  const deleted: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "DELETE") deleted.push(new URL(r.url()).pathname);
  });
  await fakeApi(page, [], reviews);
  await login(page, KEY);
  await page.getByRole("button", { name: "Đánh giá chờ duyệt" }).click();

  page.once("dialog", (d) => void d.dismiss());
  await page.getByRole("button", { name: "Xóa đánh giá số 4" }).click();
  await expect(page.getByRole("row", { name: /Lan/ })).toBeVisible();
  expect(deleted).toEqual([]);

  page.once("dialog", (d) => {
    expect(d.message()).toContain("đánh giá số 4");
    void d.accept();
  });
  await page.getByRole("button", { name: "Xóa đánh giá số 4" }).click();
  await expect(page.getByRole("row", { name: /Lan/ })).toBeHidden();
  await expect(page.getByRole("row", { name: /Minh/ })).toBeVisible();
  expect(deleted).toEqual(["/admin/reviews/4"]);
});

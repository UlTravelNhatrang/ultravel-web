import { expect, test } from "@playwright/test";
import { BUDGETS, SERVICE_KEYS } from "../../content/b2b";
import { LEAD_DESTINATIONS } from "../../content/lead-form";
import { TRAVELLERS } from "../../content/review-form";
import {
  BUSINESS_MAX_CHARS,
  NAME_MAX_CHARS,
  REVIEW_BODY_MAX_CHARS,
  REVIEW_BODY_MIN_CHARS,
  formResult,
} from "../../lib/form-result";
import { listReviews, reviewPath } from "../../lib/reviews";
import { CONTRACT_API_URL } from "./api-url";

// Hợp đồng giữa web và ultravel-api THẬT (khác e2e/ thường dùng API giả). Bắt lỗi lệch mã giữa hai repo: web đổi
// hay thêm một mã điểm đến/ngân sách/dịch vụ mà API chưa biết (hoặc ngược lại) thì test đỏ trước khi lên production.
// Chạy: npm run e2e:contract (cần API đang chạy, xem playwright.contract.config.ts).

/** API tin X-Forwarded-For từ máy trong (loopback, mạng Docker): mỗi request một IP giả để không chạm rate limit. */
let ipCounter = 0;
function fromNewIp() {
  ipCounter += 1;
  return { "X-Forwarded-For": `10.77.${Math.floor(ipCounter / 250)}.${ipCounter % 250}` };
}

const GUEST = { name: "Khách thử hợp đồng", contact: "0901234567" };

test.describe("API nhận mọi mã web đang gửi", () => {
  test("form tư vấn: mọi điểm đến", async ({ request }) => {
    for (const d of LEAD_DESTINATIONS) {
      const res = await request.post(`${CONTRACT_API_URL}/leads`, {
        data: { ...GUEST, destination: d.value },
        headers: fromNewIp(),
      });
      expect(res.status(), d.value).toBe(201);
    }
  });

  test("form audit: mọi mức ngân sách, mọi dịch vụ", async ({ request }) => {
    for (const b of BUDGETS) {
      const res = await request.post(`${CONTRACT_API_URL}/audit-requests`, {
        data: {
          name: GUEST.name,
          phone: "0905 123 456",
          business: "Quán thử",
          services: SERVICE_KEYS,
          budget: b.value,
        },
        headers: fromNewIp(),
      });
      expect(res.status(), b.value).toBe(201);
    }
  });

  test("form nhận tin", async ({ request }) => {
    const res = await request.post(`${CONTRACT_API_URL}/subscribers`, {
      data: { contact: "hop-dong@vi-du.vn" },
      headers: fromNewIp(),
    });
    expect(res.status()).toBe(204);
  });

  test("độ dài tối đa web cho nhập thì API cũng nhận", async ({ request }) => {
    const res = await request.post(`${CONTRACT_API_URL}/audit-requests`, {
      data: {
        name: "ă".repeat(NAME_MAX_CHARS),
        phone: "0905123456",
        business: "ă".repeat(BUSINESS_MAX_CHARS),
        budget: BUDGETS[0].value,
      },
      headers: fromNewIp(),
    });
    expect(res.status()).toBe(201);
  });

  test("lỗi 400 có dạng {error} mà form hiện được nguyên câu", async ({ request }) => {
    const res = await request.post(`${CONTRACT_API_URL}/leads`, {
      data: { ...GUEST, contact: "khong-phai-email", destination: LEAD_DESTINATIONS[0].value },
      headers: fromNewIp(),
    });
    const body: unknown = await res.json();
    expect(formResult(res.status(), body)).toMatchObject({ kind: "invalid" });
  });

  test("form đánh giá: mọi kiểu đi cùng, đường dẫn của mọi trang địa điểm, nội dung dài tối đa", async ({
    request,
  }) => {
    const places = listReviews().map(reviewPath);
    for (const [i, t] of TRAVELLERS.entries()) {
      const res = await request.post(`${CONTRACT_API_URL}/reviews`, {
        data: {
          place: places[i % places.length],
          stars: 5,
          name: GUEST.name,
          traveller: t.value,
          body: "ă".repeat(i === 0 ? REVIEW_BODY_MAX_CHARS : REVIEW_BODY_MIN_CHARS),
        },
        headers: fromNewIp(),
      });
      expect(res.status(), t.value).toBe(201);
    }
    for (const place of places) {
      const res = await request.post(`${CONTRACT_API_URL}/reviews`, {
        data: { place, stars: 4, name: GUEST.name, traveller: "solo", body: "ă".repeat(REVIEW_BODY_MIN_CHARS) },
        headers: fromNewIp(),
      });
      expect(res.status(), place).toBe(201);
    }
  });
});

// Đi trọn đường từ trình duyệt: CORS của API cho origin của web, CSP connect-src cho origin của API.
test.describe("mọi form gửi được từ trình duyệt", () => {
  test.beforeEach(({ page }) => {
    page.on("console", (m) => {
      expect.soft(m.text(), "vi phạm CSP").not.toMatch(/Content Security Policy/i);
    });
  });

  test("form tư vấn", async ({ page }) => {
    await page.goto("/cam-nang/lich-trinh-nha-trang-3-ngay-2-dem");
    const form = page.locator("#leadForm");
    await form.getByLabel("Họ tên").fill(GUEST.name);
    await form.getByLabel("Email hoặc số Zalo").fill(GUEST.contact);
    await form.getByRole("button").click();
    await expect(form.getByRole("status")).toContainText("Đã nhận thông tin");
  });

  test("form audit", async ({ page }) => {
    await page.goto("/marketing-du-lich");
    const form = page.getByRole("form", { name: "Đăng ký audit miễn phí" });
    await form.getByLabel("Họ tên").fill(GUEST.name);
    await form.getByLabel("Điện thoại / Zalo").fill("0905 123 456");
    await form.getByLabel("Cơ sở hoặc link Google Maps").fill("Quán thử");
    await form.getByText("SEO", { exact: true }).click();
    await form.getByRole("button", { name: /Gửi yêu cầu audit/ }).click();
    await expect(page.getByText(`Cảm ơn ${GUEST.name}.`)).toBeVisible();
  });

  test("form nhận tin", async ({ page }) => {
    await page.goto("/");
    await page.locator("#ft-contact").fill("trinh-duyet@vi-du.vn");
    await page.locator(".ft-news").getByRole("button").click();
    await expect(page.locator(".ft-news-ok")).toBeVisible();
  });

  test("form đánh giá", async ({ page }) => {
    await page.goto(reviewPath(listReviews()[0]));
    await page.locator("[data-open-review]").first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "4 sao" }).click();
    await dialog.getByLabel("Tên hiển thị").fill(GUEST.name);
    await dialog.getByLabel("Trải nghiệm của bạn").fill("Đồ uống ngon, view đẹp, phục vụ nhanh.");
    await dialog.getByRole("button", { name: "Gửi đánh giá" }).click();
    await expect(dialog.getByRole("status")).toContainText("Đã nhận đánh giá");
  });
});

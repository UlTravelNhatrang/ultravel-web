import { expect, test } from "@playwright/test";

// Bộ lọc chuyên mục ở /cam-nang nằm trên URL: chia sẻ được link, nút quay lại đúng (quy-chuan-frontend.md mục 2).

const chips = "Chuyên mục";

test("chọn chuyên mục đổi URL, chỉ hiện chuyên mục đó, nút quay lại trả về tất cả", async ({ page }) => {
  await page.goto("/cam-nang");
  const nav = page.getByRole("navigation", { name: chips });
  await expect(page.getByRole("heading", { level: 2, name: "Bài mới nhất" })).toBeVisible();

  await nav.getByRole("link", { name: /^Mẹo/ }).click();
  await expect(page).toHaveURL(/\?chuyen-muc=meo$/);
  await expect(page.getByRole("heading", { level: 2, name: "Mẹo", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Bài mới nhất" })).toHaveCount(0);

  await page.goBack();
  await expect(page.getByRole("heading", { level: 2, name: "Bài mới nhất" })).toBeVisible();
});

test("Xem tất cả mở chuyên mục, cuộn về đầu danh sách và không tải lại từ server", async ({ page }) => {
  await page.goto("/cam-nang");
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("chuyen-muc=")) requests.push(r.url());
  });
  await page.getByRole("link", { name: "Xem tất cả bài Mẹo" }).click();
  await expect(page).toHaveURL(/\?chuyen-muc=meo$/);
  await expect(page.getByRole("navigation", { name: chips })).toBeInViewport();

  await page.getByRole("link", { name: "Xem tất cả bài viết" }).click();
  await expect(page).toHaveURL(/\/cam-nang$/);
  await expect(page.getByRole("heading", { level: 2, name: "Bài mới nhất" })).toBeVisible();
  expect(requests).toEqual([]);
});

test("mở thẳng link đã lọc, số trên chip khớp số bài hiện ra", async ({ page }) => {
  await page.goto("/cam-nang?chuyen-muc=meo");
  const chip = page.getByRole("navigation", { name: chips }).locator('[aria-current="page"]');
  await expect(chip).toContainText("Mẹo");
  const count = Number(/\d+/.exec((await chip.textContent()) ?? "")?.[0]);
  await expect(page.locator("#bai-viet article")).toHaveCount(count);
});

test("chuyên mục lạ trên URL thì hiện tất cả", async ({ page }) => {
  await page.goto("/cam-nang?chuyen-muc=khong-co");
  await expect(page.getByRole("heading", { level: 2, name: "Bài mới nhất" })).toBeVisible();
});

test("HTML chưa chạy JavaScript vẫn có đủ các chuyên mục", async ({ request }) => {
  const html = await (await request.get("/cam-nang")).text();
  for (const id of ["moi-nhat", "muc-lich-trinh", "muc-am-thuc", "muc-meo", "muc-diem-den"])
    expect(html).toContain(`id="${id}"`);
});

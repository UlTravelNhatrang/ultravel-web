import { expect, test } from "@playwright/test";

// Nút "lưu" giữ trạng thái trong trình duyệt (lib/use-saved.ts): bấm là đổi, tải lại trang vẫn còn.
test("nút lưu trên thẻ khách sạn giữ trạng thái sau khi tải lại", async ({ page }) => {
  await page.goto("/khach-san");
  const save = page.getByRole("button", { name: /^Lưu / }).first();
  await expect(save).toHaveAttribute("aria-pressed", "false");

  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(page.getByRole("button", { name: /^Lưu / }).first()).toHaveAttribute("aria-pressed", "true");
});

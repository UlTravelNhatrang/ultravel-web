import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Mở dialog "Viết đánh giá" ở trang đang xem. ReviewDialog chỉ gắn listener cho [data-open-review] trong useEffect, tức
 * sau khi React hydrate; bấm sớm hơn thì không có gì xảy ra (lỗi chập chờn ở CI, docs/10 YC-012). Chờ dấu
 * `data-review-ready` mà dialog đặt trên <html> khi đã sẵn sàng, rồi bấm đúng một lần.
 */
export async function openReviewDialog(page: Page): Promise<Locator> {
  await expect(page.locator("html")).toHaveAttribute("data-review-ready");
  await page.locator("[data-open-review]").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

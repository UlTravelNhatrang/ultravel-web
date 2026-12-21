import { slugify } from "@/content/destinations";

export interface CategoryGroup<T> {
  /** Giá trị trên URL: /cam-nang?chuyen-muc=<slug> */
  slug: string;
  label: string;
  items: T[];
}

/** Gom bài theo chuyên mục, giữ nguyên thứ tự xuất hiện của chuyên mục và của bài. */
export function groupByCategory<T extends { category: string }>(items: readonly T[]): CategoryGroup<T>[] {
  const groups = new Map<string, CategoryGroup<T>>();
  for (const item of items) {
    const group = groups.get(item.category);
    if (group) group.items.push(item);
    else groups.set(item.category, { slug: slugify(item.category), label: item.category, items: [item] });
  }
  return [...groups.values()];
}

/** Số bài lẻ thì bài đầu thành thẻ ngang chiếm cả hàng, để lưới hai cột không bao giờ hở một ô. */
export function splitLead<T>(items: readonly T[]): { lead?: T; rest: T[] } {
  return items.length % 2 === 1 ? { lead: items[0], rest: items.slice(1) } : { rest: [...items] };
}

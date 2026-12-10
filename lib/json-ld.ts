/**
 * JSON cho thẻ <script type="application/ld+json">. Escape "<" để giá trị chứa "</script>" không đóng được thẻ rồi
 * chèn HTML. Chuỗi thay phải là 6 ký tự <, viết trong JS là '\\u003c': '<' (một dấu \) chính là "<",
 * không escape gì cả.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Tìm phần tử bắt buộc phải có (tra cứu trong nội dung tĩnh, ví dụ một link mạng xã hội hay một tab theo key).
 * Báo lỗi rõ ràng thay cho `!`: gõ sai trong content/ thì build hỏng ngay, không để trang lỗi lúc chạy.
 */
export function mustFind<T>(items: readonly T[], predicate: (item: T) => boolean, what: string): T {
  const found = items.find(predicate);
  if (found === undefined) throw new Error(`Missing ${what}`);
  return found;
}

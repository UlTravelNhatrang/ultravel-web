/**
 * Đọc phản hồi của các form gửi tới ultravel-api (`POST /leads`, `/audit-requests`, `/subscribers`).
 * Hàm thuần: nhận mã HTTP và body đã parse, không gọi mạng.
 * Body là `unknown` cho tới khi kiểm xong: không tin kiểu dữ liệu API trả về.
 */

export type FormResult =
  | { kind: "ok" }
  /** Dữ liệu sai (400): API trả câu lỗi tiếng Việt dành cho người dùng, hiện nguyên câu đó. */
  | { kind: "invalid"; message: string }
  | { kind: "rate-limited" }
  | { kind: "failed" };

/** Giới hạn giống API (src/forms/mod.rs, src/audit_requests/mod.rs), để trình duyệt chặn sớm chuỗi quá dài. */
export const NAME_MAX_CHARS = 100;
export const CONTACT_MAX_CHARS = 254;
export const BUSINESS_MAX_CHARS = 200;
export const PHONE_MIN_DIGITS = 9;
/** Nội dung đánh giá (src/reviews/mod.rs). */
export const REVIEW_BODY_MIN_CHARS = 20;
export const REVIEW_BODY_MAX_CHARS = 2000;
/** Ô số điện thoại cho phép khoảng trắng, dấu chấm, gạch nối: chừa chỗ cho chúng ngoài 15 chữ số. */
export const PHONE_MAX_CHARS = 30;

/** Tạo mới trả 201 (lead, audit); đăng ký nhận tin trả 204, kể cả khi đã đăng ký trước đó. */
const HTTP_CREATED = 201;
const HTTP_NO_CONTENT = 204;
const HTTP_BAD_REQUEST = 400;
const HTTP_TOO_MANY_REQUESTS = 429;
/** Câu lỗi dài hơn mức này không phải câu dành cho người dùng: coi như lỗi chung. */
const MAX_ERROR_MESSAGE_CHARS = 200;

/** Câu lỗi tiếng Việt trong `{"error": "..."}` của ultravel-api, nếu hiện được cho người dùng. */
export function errorMessage(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("error" in body)) return undefined;
  const { error } = body;
  if (typeof error !== "string") return undefined;
  const message = error.trim();
  return message && message.length <= MAX_ERROR_MESSAGE_CHARS ? message : undefined;
}

export function formResult(status: number, body: unknown): FormResult {
  if (status === HTTP_CREATED || status === HTTP_NO_CONTENT) return { kind: "ok" };
  if (status === HTTP_TOO_MANY_REQUESTS) return { kind: "rate-limited" };
  if (status === HTTP_BAD_REQUEST) {
    const message = errorMessage(body);
    if (message) return { kind: "invalid", message };
  }
  return { kind: "failed" };
}

/** Số chữ số trong ô điện thoại, để báo lỗi sớm trước khi gửi (API kiểm lại). */
export function phoneDigits(value: string): number {
  return value.replace(/\D/g, "").length;
}

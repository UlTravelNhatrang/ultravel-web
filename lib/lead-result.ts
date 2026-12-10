/**
 * Đọc phản hồi của `POST /leads` (ultravel-api). Hàm thuần: nhận mã HTTP và body đã parse, không gọi mạng.
 * Body là `unknown` cho tới khi kiểm xong: không tin kiểu dữ liệu API trả về.
 */

export type LeadResult =
  | { kind: "ok" }
  /** Dữ liệu sai (400): API trả câu lỗi tiếng Việt dành cho người dùng, hiện nguyên câu đó. */
  | { kind: "invalid"; message: string }
  | { kind: "rate-limited" }
  | { kind: "failed" };

/** Giới hạn giống API (src/leads/mod.rs), để trình duyệt chặn sớm chuỗi quá dài. */
export const LEAD_NAME_MAX_CHARS = 100;
export const LEAD_CONTACT_MAX_CHARS = 254;

const HTTP_CREATED = 201;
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

export function leadResult(status: number, body: unknown): LeadResult {
  if (status === HTTP_CREATED) return { kind: "ok" };
  if (status === HTTP_TOO_MANY_REQUESTS) return { kind: "rate-limited" };
  if (status === HTTP_BAD_REQUEST) {
    const message = errorMessage(body);
    if (message) return { kind: "invalid", message };
  }
  return { kind: "failed" };
}

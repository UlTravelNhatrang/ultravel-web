import type { AuditBudget, ServiceKey } from "@/content/b2b";
import type { TravellerCode } from "@/content/review-form";
import { type FormResult, formResult } from "./form-result";

/**
 * Gửi các form công khai tới ultravel-api, gọi thẳng từ trình duyệt.
 *
 * Không đi qua server của Next (trái thói quen ở docs/stack/kien-truc.md mục 4.2) vì API giới hạn tần suất theo IP
 * của khách: đi qua server thì API chỉ thấy IP của server, mọi khách dùng chung một hạn mức. Endpoint công khai,
 * không cần khóa, và API tự kiểm dữ liệu, nên không có gì bí mật bị lộ.
 */

/** Gốc URL của API, công khai. Chưa đặt thì form báo chưa gửi được thay vì báo thành công giả. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

const FORM_TIMEOUT_MS = 10_000;

async function postForm(path: string, input: object): Promise<FormResult> {
  if (!API_URL) return { kind: "failed" };
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(FORM_TIMEOUT_MS),
    });
    // 204 không có body: json() lỗi thì coi body là null.
    const body: unknown = await response.json().catch(() => null);
    return formResult(response.status, body);
  } catch {
    // Mất mạng, hết thời hạn, CORS bị chặn: người dùng chỉ cần biết là chưa gửi được.
    return { kind: "failed" };
  }
}

export interface LeadInput {
  name: string;
  contact: string;
  destination: string;
}

/** Form tư vấn (`LeadForm`). */
export function submitLead(input: LeadInput): Promise<FormResult> {
  return postForm("/leads", input);
}

export interface AuditRequestInput {
  name: string;
  phone: string;
  business: string;
  services: ServiceKey[];
  budget: AuditBudget;
}

/** Form audit miễn phí ở trang B2B (`AuditForm`). */
export function submitAuditRequest(input: AuditRequestInput): Promise<FormResult> {
  return postForm("/audit-requests", input);
}

export interface ReviewInput {
  /** Đường dẫn trang địa điểm, ví dụ `/nha-trang/uong-gi/song-xanh-cafe`. */
  place: string;
  stars: number;
  name: string;
  traveller: TravellerCode;
  body: string;
}

/** Form "Viết đánh giá" ở trang địa điểm (`ReviewDialog`). API lưu chờ duyệt, không đăng ngay. */
export function submitReview(input: ReviewInput): Promise<FormResult> {
  return postForm("/reviews", input);
}

/** Form nhận ưu đãi ở chân trang (`NewsletterForm`). Đã đăng ký rồi API vẫn báo thành công. */
export function submitSubscriber(contact: string): Promise<FormResult> {
  return postForm("/subscribers", { contact });
}

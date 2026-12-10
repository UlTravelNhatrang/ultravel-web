import { type LeadResult, leadResult } from "./lead-result";

/**
 * Gửi form tư vấn tới `POST /leads` của ultravel-api, gọi thẳng từ trình duyệt.
 *
 * Không đi qua server của Next (trái thói quen ở docs/stack/kien-truc.md mục 4.2) vì API giới hạn tần suất theo IP
 * của khách: đi qua server thì API chỉ thấy IP của server, mọi khách dùng chung một hạn mức. Endpoint công khai,
 * không cần khóa, và API tự kiểm dữ liệu, nên không có gì bí mật bị lộ.
 */

/** Gốc URL của API, công khai. Chưa đặt thì form báo chưa gửi được thay vì báo thành công giả. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

const LEAD_TIMEOUT_MS = 10_000;

export interface LeadInput {
  name: string;
  contact: string;
  destination: string;
}

export async function submitLead(input: LeadInput): Promise<LeadResult> {
  if (!API_URL) return { kind: "failed" };
  try {
    const response = await fetch(`${API_URL}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(LEAD_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    return leadResult(response.status, body);
  } catch {
    // Mất mạng, hết thời hạn, CORS bị chặn: người dùng chỉ cần biết là chưa gửi được.
    return { kind: "failed" };
  }
}

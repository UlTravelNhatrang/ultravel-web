import type { AdminTab } from "@/content/admin";
import {
  type AuditRequestRow,
  type Erased,
  type LeadRow,
  type ReviewRow,
  type SubscriberRow,
  parseAuditRequests,
  parseErased,
  parseLeads,
  parseReviews,
  parseSubscribers,
} from "./admin-data";
import { errorMessage } from "./form-result";
import { API_URL } from "./forms-api";

/**
 * Gọi các route `/admin/...` của ultravel-api từ trình duyệt, với khóa admin người quản trị tự nhập.
 *
 * Ngoại lệ của mục 4.2 (`docs/stack/kien-truc.md`): khóa không nằm trong code hay biến `NEXT_PUBLIC_*`, chỉ ở bộ nhớ
 * của tab đang mở (state React, không lưu storage). Đi qua server Next thì Next phải giữ khóa và tự có đăng nhập
 * riêng, nhiều thành phần hơn mà không an toàn hơn.
 */

const ADMIN_TIMEOUT_MS = 10_000;
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_UNAUTHORIZED = 401;
const HTTP_NO_CONTENT = 204;
const HTTP_NOT_FOUND = 404;
/** Đủ cho việc trực hằng ngày; API cho tối đa 200. */
const PAGE_SIZE = 200;

export type AdminRows =
  | { tab: "leads"; rows: LeadRow[] }
  | { tab: "audit-requests"; rows: AuditRequestRow[] }
  | { tab: "subscribers"; rows: SubscriberRow[] }
  | { tab: "reviews"; rows: ReviewRow[] };

export type Loaded<T> = { kind: "ok"; data: T } | { kind: "unauthorized" } | { kind: "failed" };

export type EraseResult = Loaded<Erased> | { kind: "invalid"; message: string };

async function call(path: string, key: string, init?: RequestInit): Promise<{ status: number; body: unknown }> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(ADMIN_TIMEOUT_MS),
  });
  const body: unknown = await response.json().catch(() => null);
  return { status: response.status, body };
}

function parse(tab: AdminTab, body: unknown): AdminRows | undefined {
  switch (tab) {
    case "leads": {
      const rows = parseLeads(body);
      return rows && { tab, rows };
    }
    case "audit-requests": {
      const rows = parseAuditRequests(body);
      return rows && { tab, rows };
    }
    case "subscribers": {
      const rows = parseSubscribers(body);
      return rows && { tab, rows };
    }
    case "reviews": {
      const rows = parseReviews(body);
      return rows && { tab, rows };
    }
  }
}

export async function loadRows(tab: AdminTab, key: string): Promise<Loaded<AdminRows>> {
  if (!API_URL) return { kind: "failed" };
  try {
    const { status, body } = await call(`/admin/${tab}?limit=${String(PAGE_SIZE)}`, key);
    if (status === HTTP_UNAUTHORIZED) return { kind: "unauthorized" };
    const data = status === HTTP_OK ? parse(tab, body) : undefined;
    return data ? { kind: "ok", data } : { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

export type DeleteResult = { kind: "ok" } | { kind: "unauthorized" } | { kind: "failed" };

/** Gỡ một đánh giá khỏi hàng chờ. 404 (đã bị xóa, ví dụ ở tab khác) cũng là đạt: dòng đó đã không còn. */
export async function deleteReview(id: number, key: string): Promise<DeleteResult> {
  if (!API_URL) return { kind: "failed" };
  try {
    const { status } = await call(`/admin/reviews/${String(id)}`, key, { method: "DELETE" });
    if (status === HTTP_UNAUTHORIZED) return { kind: "unauthorized" };
    return status === HTTP_NO_CONTENT || status === HTTP_NOT_FOUND ? { kind: "ok" } : { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

export async function eraseContact(contact: string, key: string): Promise<EraseResult> {
  if (!API_URL) return { kind: "failed" };
  try {
    const { status, body } = await call("/admin/erasures", key, {
      method: "POST",
      body: JSON.stringify({ contact }),
    });
    if (status === HTTP_UNAUTHORIZED) return { kind: "unauthorized" };
    if (status === HTTP_BAD_REQUEST) {
      const message = errorMessage(body);
      if (message) return { kind: "invalid", message };
    }
    const data = status === HTTP_OK ? parseErased(body) : undefined;
    return data ? { kind: "ok", data } : { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

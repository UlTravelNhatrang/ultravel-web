/**
 * Đọc dữ liệu từ các route admin của ultravel-api. Hàm thuần: nhận body đã parse (`unknown`), trả về kiểu đã kiểm
 * hoặc `undefined` khi body không đúng dạng (không tin kiểu API trả về).
 */

export interface LeadRow {
  id: number;
  name: string;
  contact: string;
  destination: string;
  createdAt: number;
}

export interface AuditRequestRow {
  id: number;
  name: string;
  phone: string;
  business: string;
  services: string[];
  budget: string;
  createdAt: number;
}

export interface SubscriberRow {
  id: number;
  contact: string;
  createdAt: number;
}

export interface ReviewRow {
  id: number;
  /** Đường dẫn trang địa điểm trên website. */
  place: string;
  stars: number;
  name: string;
  traveller: string;
  body: string;
  createdAt: number;
}

export interface Erased {
  leads: number;
  auditRequests: number;
  subscribers: number;
}

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(row: Fields, key: string): string | undefined {
  const value = row[key];
  return typeof value === "string" ? value : undefined;
}

function int(row: Fields, key: string): number | undefined {
  const value = row[key];
  return typeof value === "number" && Number.isInteger(value) ? value : undefined;
}

/** Mảng mà mọi phần tử đọc được; một phần tử hỏng thì cả danh sách coi như hỏng (không hiện nửa vời). */
function list<T>(body: unknown, read: (row: Fields) => T | undefined): T[] | undefined {
  if (!Array.isArray(body)) return undefined;
  const rows: T[] = [];
  for (const item of body) {
    const row = isFields(item) ? read(item) : undefined;
    if (row === undefined) return undefined;
    rows.push(row);
  }
  return rows;
}

function readLead(row: Fields): LeadRow | undefined {
  const id = int(row, "id");
  const name = str(row, "name");
  const contact = str(row, "contact");
  const destination = str(row, "destination");
  const createdAt = int(row, "created_at");
  if (id === undefined || name === undefined || contact === undefined) return undefined;
  if (destination === undefined || createdAt === undefined) return undefined;
  return { id, name, contact, destination, createdAt };
}

function readAuditRequest(row: Fields): AuditRequestRow | undefined {
  const id = int(row, "id");
  const name = str(row, "name");
  const phone = str(row, "phone");
  const business = str(row, "business");
  const budget = str(row, "budget");
  const createdAt = int(row, "created_at");
  const services: unknown = row.services;
  if (id === undefined || name === undefined || phone === undefined || business === undefined) return undefined;
  if (budget === undefined || createdAt === undefined) return undefined;
  if (!Array.isArray(services) || !services.every((s): s is string => typeof s === "string")) return undefined;
  return { id, name, phone, business, services, budget, createdAt };
}

function readSubscriber(row: Fields): SubscriberRow | undefined {
  const id = int(row, "id");
  const contact = str(row, "contact");
  const createdAt = int(row, "created_at");
  if (id === undefined || contact === undefined || createdAt === undefined) return undefined;
  return { id, contact, createdAt };
}

function readReview(row: Fields): ReviewRow | undefined {
  const id = int(row, "id");
  const place = str(row, "place");
  const stars = int(row, "stars");
  const name = str(row, "name");
  const traveller = str(row, "traveller");
  const body = str(row, "body");
  const createdAt = int(row, "created_at");
  if (id === undefined || place === undefined || stars === undefined || name === undefined) return undefined;
  if (traveller === undefined || body === undefined || createdAt === undefined) return undefined;
  return { id, place, stars, name, traveller, body, createdAt };
}

export const parseLeads = (body: unknown) => list(body, readLead);
export const parseReviews = (body: unknown) => list(body, readReview);
export const parseAuditRequests = (body: unknown) => list(body, readAuditRequest);
export const parseSubscribers = (body: unknown) => list(body, readSubscriber);

export function parseErased(body: unknown): Erased | undefined {
  if (!isFields(body)) return undefined;
  const leads = int(body, "leads");
  const auditRequests = int(body, "audit_requests");
  const subscribers = int(body, "subscribers");
  if (leads === undefined || auditRequests === undefined || subscribers === undefined) return undefined;
  return { leads, auditRequests, subscribers };
}

const VIETNAM_TIME = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  // dateStyle "short" của vi-VN cho năm 2 chữ số: ghi đủ để không nhầm năm.
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const MS_PER_SECOND = 1000;

/** Unix giây (UTC, như API lưu) → giờ Việt Nam, ví dụ "12:05 10/12/2026". */
export function formatUnixTime(seconds: number): string {
  return VIETNAM_TIME.format(new Date(seconds * MS_PER_SECOND));
}

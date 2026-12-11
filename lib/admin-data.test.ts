import { describe, expect, it } from "vitest";
import {
  formatUnixTime,
  parseAuditRequests,
  parseErased,
  parseLeads,
  parseReviews,
  parseSubscribers,
} from "./admin-data";

describe("parseReviews", () => {
  it("đọc đúng dạng API trả về, giữ nguyên xuống dòng trong nội dung", () => {
    const body = [
      {
        id: 3,
        place: "/nha-trang/uong-gi/song-xanh-cafe",
        stars: 5,
        name: "Lan",
        traveller: "couple",
        body: "Cà phê ngon.\nSẽ quay lại.",
        created_at: 1_796_878_535,
      },
    ];
    expect(parseReviews(body)).toEqual([
      {
        id: 3,
        place: "/nha-trang/uong-gi/song-xanh-cafe",
        stars: 5,
        name: "Lan",
        traveller: "couple",
        body: "Cà phê ngon.\nSẽ quay lại.",
        createdAt: 1_796_878_535,
      },
    ]);
  });

  it("thiếu trường hoặc sai kiểu là không đọc được", () => {
    expect(
      parseReviews([{ id: 1, place: "/a/b", stars: "5", name: "A", traveller: "solo", body: "x", created_at: 1 }]),
    ).toBeUndefined();
    expect(
      parseReviews([{ id: 1, place: "/a/b", stars: 5, name: "A", traveller: "solo", created_at: 1 }]),
    ).toBeUndefined();
  });
});

describe("parseLeads", () => {
  it("đọc đúng dạng API trả về, đổi created_at thành createdAt", () => {
    const body = [
      {
        id: 2,
        name: "Nguyễn An",
        contact: "0901234567",
        contact_kind: "phone",
        destination: "da-lat",
        created_at: 1_796_878_535,
      },
    ];
    expect(parseLeads(body)).toEqual([
      { id: 2, name: "Nguyễn An", contact: "0901234567", destination: "da-lat", createdAt: 1_796_878_535 },
    ]);
    expect(parseLeads([])).toEqual([]);
  });

  it("body không phải mảng, hoặc có một dòng hỏng, là không đọc được", () => {
    expect(parseLeads({ error: "unauthorized" })).toBeUndefined();
    expect(parseLeads(null)).toBeUndefined();
    const broken = [
      { id: 1, name: "A", contact: "a@b.vn", destination: "da-lat", created_at: 1 },
      { id: "2", name: "B", contact: "b@b.vn", destination: "da-lat", created_at: 1 },
    ];
    expect(parseLeads(broken)).toBeUndefined();
  });
});

describe("parseAuditRequests", () => {
  it("đọc mảng dịch vụ", () => {
    const body = [
      {
        id: 1,
        name: "Trần B",
        phone: "0905123456",
        business: "Quán A",
        services: ["seo", "maps"],
        budget: "over-15m",
        created_at: 5,
      },
    ];
    expect(parseAuditRequests(body)?.[0]?.services).toEqual(["seo", "maps"]);
  });

  it("services không phải mảng chuỗi là hỏng", () => {
    const body = [{ id: 1, name: "B", phone: "1", business: "Q", services: "seo", budget: "unknown", created_at: 5 }];
    expect(parseAuditRequests(body)).toBeUndefined();
    const mixed = [{ ...body[0], services: ["seo", 3] }];
    expect(parseAuditRequests(mixed)).toBeUndefined();
  });
});

describe("parseSubscribers", () => {
  it("đọc liên hệ và thời điểm đăng ký gần nhất", () => {
    expect(parseSubscribers([{ id: 3, contact: "a@b.vn", contact_kind: "email", created_at: 9 }])).toEqual([
      { id: 3, contact: "a@b.vn", createdAt: 9 },
    ]);
  });
});

describe("parseErased", () => {
  it("đọc số dòng đã xóa", () => {
    expect(parseErased({ leads: 1, audit_requests: 0, subscribers: 2 })).toEqual({
      leads: 1,
      auditRequests: 0,
      subscribers: 2,
    });
    expect(parseErased({ leads: 1 })).toBeUndefined();
    expect(parseErased([])).toBeUndefined();
  });
});

describe("formatUnixTime", () => {
  it("hiện theo giờ Việt Nam (UTC+7)", () => {
    // 2026-12-10 05:00:00 UTC = 12:00 ở Việt Nam.
    expect(formatUnixTime(Date.UTC(2026, 11, 10, 5, 0, 0) / 1000)).toContain("12:00");
    expect(formatUnixTime(Date.UTC(2026, 11, 10, 5, 0, 0) / 1000)).toContain("10/12/2026");
  });
});

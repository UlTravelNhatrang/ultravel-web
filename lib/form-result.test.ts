import { describe, expect, it } from "vitest";
import { formResult, phoneDigits } from "./form-result";

describe("formResult", () => {
  it("201 (tạo lead, audit) và 204 (đăng ký nhận tin) là đã gửi", () => {
    expect(formResult(201, { id: 1 })).toEqual({ kind: "ok" });
    expect(formResult(204, null)).toEqual({ kind: "ok" });
  });

  it("400 hiện câu lỗi của API", () => {
    expect(formResult(400, { error: "Email hoặc số Zalo không hợp lệ." })).toEqual({
      kind: "invalid",
      message: "Email hoặc số Zalo không hợp lệ.",
    });
  });

  it("400 mà body lạ, rỗng hoặc quá dài thì là lỗi chung", () => {
    expect(formResult(400, null)).toEqual({ kind: "failed" });
    expect(formResult(400, { error: 42 })).toEqual({ kind: "failed" });
    expect(formResult(400, { error: "  " })).toEqual({ kind: "failed" });
    expect(formResult(400, { error: "x".repeat(500) })).toEqual({ kind: "failed" });
  });

  it("429 là gửi quá nhiều lần", () => {
    expect(formResult(429, { error: "too many requests" })).toEqual({ kind: "rate-limited" });
  });

  it("mã khác (200, 422, 500, 502) là lỗi chung, không lộ chi tiết", () => {
    for (const status of [200, 422, 500, 502]) {
      expect(formResult(status, { error: "internal error" })).toEqual({ kind: "failed" });
    }
  });
});

describe("phoneDigits", () => {
  it("chỉ đếm chữ số, bỏ khoảng trắng và dấu", () => {
    expect(phoneDigits("0905 123.456")).toBe(10);
    expect(phoneDigits("+84 (905) 123-456")).toBe(11);
    expect(phoneDigits("abc")).toBe(0);
  });
});

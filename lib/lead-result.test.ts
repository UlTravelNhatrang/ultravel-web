import { describe, expect, it } from "vitest";
import { leadResult } from "./lead-result";

describe("leadResult", () => {
  it("201 là đã gửi", () => {
    expect(leadResult(201, { id: 1 })).toEqual({ kind: "ok" });
  });

  it("400 hiện câu lỗi của API", () => {
    expect(leadResult(400, { error: "Email hoặc số Zalo không hợp lệ." })).toEqual({
      kind: "invalid",
      message: "Email hoặc số Zalo không hợp lệ.",
    });
  });

  it("400 mà body lạ, rỗng hoặc quá dài thì là lỗi chung", () => {
    expect(leadResult(400, null)).toEqual({ kind: "failed" });
    expect(leadResult(400, { error: 42 })).toEqual({ kind: "failed" });
    expect(leadResult(400, { error: "  " })).toEqual({ kind: "failed" });
    expect(leadResult(400, { error: "x".repeat(500) })).toEqual({ kind: "failed" });
  });

  it("429 là gửi quá nhiều lần", () => {
    expect(leadResult(429, { error: "too many requests" })).toEqual({ kind: "rate-limited" });
  });

  it("mã khác (422, 500, 502) là lỗi chung, không lộ chi tiết", () => {
    for (const status of [200, 422, 500, 502]) {
      expect(leadResult(status, { error: "internal error" })).toEqual({ kind: "failed" });
    }
  });
});

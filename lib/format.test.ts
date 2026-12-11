import { describe, expect, it } from "vitest";
import { isOpenAt, isoDate, msToVietnamMidnight, pad, todayLabel } from "./format";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

describe("pad, isoDate", () => {
  it("thêm số 0 và đổi dd.mm.yyyy sang yyyy-mm-dd", () => {
    expect(pad(7)).toBe("07");
    expect(pad(12)).toBe("12");
    expect(isoDate("12.11.2026")).toBe("2026-11-12");
  });
});

describe("todayLabel", () => {
  it("theo giờ Việt Nam, không theo múi giờ của máy", () => {
    // 2026-12-10 18:30 UTC là 01:30 ngày 11 ở Việt Nam (UTC+7).
    expect(todayLabel(new Date(Date.UTC(2026, 11, 10, 18, 30)))).toBe("11.12.2026");
    expect(todayLabel(new Date(Date.UTC(2026, 11, 10, 16, 59)))).toBe("10.12.2026");
  });
});

describe("msToVietnamMidnight", () => {
  it("đếm tới 0 giờ Việt Nam kế tiếp (cộng 1 giây đệm)", () => {
    // 23:00 Việt Nam = 16:00 UTC: còn 1 giờ.
    expect(msToVietnamMidnight(Date.UTC(2026, 11, 10, 16, 0))).toBe(HOUR_MS + 1000);
    // Đúng 0 giờ Việt Nam: tới nửa đêm hôm sau.
    expect(msToVietnamMidnight(Date.UTC(2026, 11, 10, 17, 0))).toBe(DAY_MS + 1000);
  });
});

describe("isOpenAt", () => {
  it("giờ mở cửa trong ngày", () => {
    expect(isOpenAt(7, 7, 22)).toBe(true);
    expect(isOpenAt(22, 7, 22)).toBe(false);
    expect(isOpenAt(6, 7, 22)).toBe(false);
  });

  it("quán đóng cửa sau nửa đêm (16h tới 1h)", () => {
    expect(isOpenAt(23, 16, 1)).toBe(true);
    expect(isOpenAt(0, 16, 1)).toBe(true);
    expect(isOpenAt(1, 16, 1)).toBe(false);
    expect(isOpenAt(12, 16, 1)).toBe(false);
  });
});

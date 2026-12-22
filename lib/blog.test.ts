import { describe, expect, it } from "vitest";
import { groupByCategory, splitLead } from "./blog";

describe("groupByCategory", () => {
  it("gom theo chuyên mục, giữ thứ tự và tạo slug không dấu", () => {
    const items = [
      { category: "Điểm đến", id: 1 },
      { category: "Mẹo", id: 2 },
      { category: "Điểm đến", id: 3 },
    ];
    expect(groupByCategory(items)).toEqual([
      { slug: "diem-den", label: "Điểm đến", items: [items[0], items[2]] },
      { slug: "meo", label: "Mẹo", items: [items[1]] },
    ]);
  });

  it("không có bài thì không có chuyên mục", () => {
    expect(groupByCategory([])).toEqual([]);
  });
});

describe("splitLead", () => {
  it("số lẻ: bài đầu đứng riêng, phần còn lại chẵn", () => {
    expect(splitLead([1, 2, 3])).toEqual({ lead: 1, rest: [2, 3] });
    expect(splitLead([1])).toEqual({ lead: 1, rest: [] });
  });

  it("số chẵn: tất cả nằm trong lưới", () => {
    expect(splitLead([1, 2])).toEqual({ rest: [1, 2] });
    expect(splitLead([])).toEqual({ rest: [] });
  });
});

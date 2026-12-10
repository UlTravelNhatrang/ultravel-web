import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// `next dev` tìm dấu mở của khối nextjs-agent-rules bằng indexOf rồi thay từ đó tới dấu đóng. Dấu mở xuất hiện sớm
// hơn (chép vào câu hướng dẫn) thì mọi quy chuẩn nằm giữa bị xóa (docs/stack/loi-thuong-gap.md W10).
const START = ["<!-- BEGIN:", "nextjs-agent-rules -->"].join("");
const END = ["<!-- END:", "nextjs-agent-rules -->"].join("");

describe("AGENTS.md", () => {
  const text = readFileSync(join(import.meta.dirname, "..", "AGENTS.md"), "utf8");

  it("dấu mở và dấu đóng của khối next dev mỗi thứ đúng một lần, khối nằm ở cuối file", () => {
    expect(text.split(START)).toHaveLength(2);
    expect(text.split(END)).toHaveLength(2);
    expect(text.indexOf(START)).toBeGreaterThan(text.indexOf("## Định nghĩa"));
  });
});

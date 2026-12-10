import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findMojibake } from "./mojibake";

/** Mô phỏng đúng lỗi W1: byte UTF-8 bị đọc thành Windows-1252/Latin-1. */
const asLatin1 = (text: string) => Buffer.from(text, "utf8").toString("latin1");
// Ký tự hỏng dựng từ mã số lúc chạy: viết thẳng (kể cả dạng thoát \u, công cụ format có thể đổi thành ký tự thật) thì
// chính file này bị test quét bên dưới báo.
/** Windows-1252 khác Latin-1 ở byte 0x80–0x9F; "đ" (C4 91) thành "Ä" + dấu nháy U+2018. */
const D_AS_CP1252 = String.fromCodePoint(0xc4, 0x2018);
const REPLACEMENT_CHAR = String.fromCodePoint(0xfffd);

describe("findMojibake", () => {
  it("chữ Việt đúng (kể cả chữ hoa Ã, Â) không bị báo", () => {
    expect(findMojibake("Họ tên, đặt chỗ, khách sạn\nNGÃ BA, ÂM THANH, Ăn uống")).toEqual([]);
  });

  it("bắt chữ bị đọc nhầm thành Latin-1, báo đúng dòng", () => {
    const broken = `dòng đúng\n${asLatin1("Đặt chỗ ở Nha Trang")}`;
    expect(findMojibake(broken)).toEqual([{ line: 2, text: asLatin1("Đặt chỗ ở Nha Trang") }]);
  });

  it("bắt chữ bị đọc nhầm thành Windows-1252 và ký tự đã mất (U+FFFD)", () => {
    expect(findMojibake(`${D_AS_CP1252}ặt`)).toHaveLength(1);
    expect(findMojibake(`Kh${REPLACEMENT_CHAR}ch`)).toHaveLength(1);
  });
});

// Chặn tự động W1: mọi file văn bản trong repo (git ls-files, kể cả file mới chưa commit) phải không có chữ hỏng.
const TEXT_FILE = /\.(ts|tsx|js|mjs|cjs|json|md|css|ya?ml|html|txt)$/;
const ROOT = join(import.meta.dirname, "..");

describe("file trong repo", () => {
  it("không có chữ bị hỏng mã hóa (docs/09 W1: ghi file có dấu bằng shell)", () => {
    const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
      cwd: ROOT,
      encoding: "utf8",
    })
      .split("\n")
      .filter((f) => TEXT_FILE.test(f));
    expect(files.length).toBeGreaterThan(0);

    const broken = files.flatMap((file) => {
      let content: string;
      try {
        content = readFileSync(join(ROOT, file), "utf8");
      } catch {
        // File đã xóa ở máy nhưng chưa stage việc xóa.
        return [];
      }
      return findMojibake(content).map((m) => `${file}:${String(m.line)}  ${m.text}`);
    });
    expect(broken, "Sửa lại bằng Edit/Write, không qua shell").toEqual([]);
  });
});

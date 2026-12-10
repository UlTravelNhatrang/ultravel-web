/**
 * Tìm chữ bị hỏng mã hóa (docs/09 W1): file UTF-8 bị đọc thành Windows-1252/Latin-1 rồi ghi lại, nên mỗi chữ có dấu
 * thành 2–3 ký tự lạ (chữ "á" thành chữ A ngã đi kèm dấu chấm than ngược), hoặc ký tự không đọc được thành U+FFFD.
 * Hàm thuần: nhận chuỗi, trả các dòng nghi hỏng. Regex viết dạng thoát \u để chính file này không chứa chữ hỏng.
 */

/** Byte tiếp nối của UTF-8 (0x80–0xBF) sau khi bị đọc thành Windows-1252: dải Latin-1 và các ký tự 0x80–0x9F. */
const CONTINUATION =
  "[\\u0080-\\u00BF\\u20AC\\u201A\\u0192\\u201E\\u2026\\u2020\\u2021\\u02C6\\u2030\\u0160\\u2039\\u0152\\u017D" +
  "\\u2018\\u2019\\u201C\\u201D\\u2022\\u2013\\u2014\\u02DC\\u2122\\u0161\\u203A\\u0153\\u017E\\u0178]";

/**
 * - Byte đầu của chữ 2 byte trong tiếng Việt (C2–C6: Â Ã Ä Å Æ) đứng ngay trước một byte tiếp nối.
 * - Chữ 3 byte E1 BA/BB xx (ạ, ế, ở…) thành "á" + "º"/"»" + byte tiếp nối.
 * - U+FFFD: ký tự đã mất hẳn.
 * Chữ Việt thật không có các cặp này: "Ã" (ngã) luôn theo sau bởi chữ cái, khoảng trắng hay dấu câu thường.
 */
const MOJIBAKE = new RegExp(`[\\u00C2-\\u00C6]${CONTINUATION}|\\u00E1[\\u00BA\\u00BB]${CONTINUATION}|\\uFFFD`);

export interface MojibakeLine {
  /** Số dòng, đếm từ 1. */
  line: number;
  text: string;
}

const MAX_SNIPPET_CHARS = 120;

export function findMojibake(content: string): MojibakeLine[] {
  return content
    .split("\n")
    .flatMap((text, i) =>
      MOJIBAKE.test(text) ? [{ line: i + 1, text: text.trim().slice(0, MAX_SNIPPET_CHARS) }] : [],
    );
}

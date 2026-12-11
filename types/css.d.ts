import "react";

// Biến CSS (`--brand`, `--v`…) truyền qua `style`: React nhận mọi khóa nhưng kiểu CSSProperties không có chúng.
// Khai báo một lần ở đây thay cho ép kiểu `as CSSProperties` ở từng chỗ dùng.
declare module "react" {
  // Gộp khai báo với interface CSSProperties của React chỉ làm được bằng interface; luật này tự đổi sang `type`
  // (Record) thì khai báo thành kiểu mới, không còn gộp, và mọi chỗ dùng biến CSS báo lỗi.
  // eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}

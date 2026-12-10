// Chữ của trang lỗi (app/(site)/error.tsx, app/global-error.tsx). Thông báo chung, không in chi tiết lỗi
// ra giao diện (docs/stack/bao-mat.md mục 6).

export const ERROR_PAGE = {
  eyebrow: "Có lỗi xảy ra",
  title: "Trang này đang gặp sự cố",
  text: "Ultravel đã ghi nhận lỗi. Bạn thử tải lại, hoặc quay về trang chủ trong lúc chờ sửa.",
  retry: "Thử lại",
  home: "Về trang chủ",
  /** Thẻ <title> của global-error (không dùng được metadata ở đó). */
  documentTitle: "Có lỗi xảy ra | Ultravel",
};

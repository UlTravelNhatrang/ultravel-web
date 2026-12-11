// Chữ của form "Viết đánh giá" (components/review/ReviewDialog.tsx). Lỗi kiểm dữ liệu chi tiết do API trả về.
import type { TravellerType } from "@/types/review";

/** Mã "Bạn đi cùng" mà ultravel-api nhận (`POST /reviews`, enum Traveller). */
export type TravellerCode = "couple" | "family" | "friends" | "solo";

export const TRAVELLERS: { value: TravellerCode; label: TravellerType }[] = [
  { value: "couple", label: "Cặp đôi" },
  { value: "family", label: "Gia đình" },
  { value: "friends", label: "Nhóm bạn" },
  { value: "solo", label: "Đi một mình" },
];

export const REVIEW_FORM = {
  title: "Viết đánh giá",
  close: "Đóng",
  starsLegend: "Bạn chấm mấy sao?",
  starLabel: (n: number) => `${String(n)} sao`,
  starsError: "Chọn số sao trước khi gửi.",
  nameLabel: "Tên hiển thị",
  nameError: "Nhập tên để hiển thị cùng đánh giá.",
  travellerLabel: "Bạn đi cùng",
  bodyLabel: "Trải nghiệm của bạn",
  bodyPlaceholder: "Đồ uống, view, giá, phục vụ… càng cụ thể càng giúp người sau.",
  bodyError: (min: number) => `Viết ít nhất ${String(min)} ký tự.`,
  submit: "Gửi đánh giá",
  sending: "Đang gửi…",
  sent: "Đã nhận đánh giá của bạn. Ultravel sẽ kiểm tra và đăng trong 24 giờ.",
  rateLimited: "Bạn đã gửi nhiều lần trong một giờ. Vui lòng thử lại sau.",
  failed: "Chưa gửi được. Kiểm tra kết nối mạng rồi thử lại.",
};

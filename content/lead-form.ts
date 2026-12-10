// Chữ của form tư vấn (components/home/LeadForm.tsx). Lỗi kiểm dữ liệu chi tiết (email sai dạng…) do API trả về.

export type LeadField = "name" | "contact";

export const LEAD_FIELDS: { id: LeadField; label: string; error: string; autoComplete?: string }[] = [
  { id: "name", label: "Họ tên", error: "Vui lòng nhập họ tên.", autoComplete: "name" },
  { id: "contact", label: "Email hoặc số Zalo", error: "Nhập email hoặc số Zalo để chúng tôi liên hệ." },
];

/** `value` phải khớp enum Destination của ultravel-api. */
export const LEAD_DESTINATIONS = [
  { value: "nha-trang", label: "Nha Trang" },
  { value: "da-lat", label: "Đà Lạt" },
  { value: "phu-quoc", label: "Phú Quốc" },
] as const;

export const LEAD_TEXT = {
  live: "Tư vấn đang trực",
  free: "Miễn phí",
  perks: [
    "Theo ngân sách và số ngày của bạn",
    "Quán ăn, giá vé vừa kiểm tra tuần này",
    "Nhắn qua Zalo, không gọi làm phiền",
  ],
  destinationLegend: "Bạn muốn đi đâu?",
  submit: "Nhận lịch trình miễn phí",
  sending: "Đang gửi…",
  note: "Không spam. Thông tin chỉ dùng để tư vấn chuyến đi.",
  sent: "Đã nhận thông tin. Ultravel sẽ nhắn bạn qua Zalo trong giờ hành chính.",
  rateLimited: "Bạn đã gửi nhiều lần trong một giờ. Vui lòng thử lại sau, hoặc gọi số ở chân trang.",
  failed: "Chưa gửi được. Kiểm tra kết nối mạng rồi thử lại, hoặc gọi số ở chân trang.",
};

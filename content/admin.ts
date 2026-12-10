// Chữ của trang quản trị /admin (components/admin/AdminConsole.tsx). Trang nội bộ, không index.

export type AdminTab = "leads" | "audit-requests" | "subscribers";

export const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: "leads", label: "Khách cần tư vấn" },
  { id: "audit-requests", label: "Yêu cầu audit B2B" },
  { id: "subscribers", label: "Đăng ký nhận tin" },
];

export const ADMIN_TEXT = {
  title: "Quản trị Ultravel",
  keyLabel: "Khóa admin",
  keyHint: "Khóa chỉ giữ trong tab này, đóng tab hoặc tải lại trang là phải nhập lại.",
  enter: "Vào",
  logout: "Thoát",
  reload: "Tải lại",
  loading: "Đang tải…",
  empty: "Chưa có dữ liệu.",
  unauthorized: "Khóa không đúng.",
  failed: "Không tải được. Kiểm tra kết nối hoặc API, rồi bấm Tải lại.",
  noApi: "Chưa cấu hình địa chỉ API (NEXT_PUBLIC_API_URL).",
  columns: {
    id: "Mã",
    time: "Lúc gửi",
    name: "Họ tên",
    contact: "Liên hệ",
    destination: "Điểm đến",
    phone: "Điện thoại",
    business: "Cơ sở",
    services: "Mảng quan tâm",
    budget: "Ngân sách",
    lastSubscribed: "Đăng ký gần nhất",
  },
  erase: {
    heading: "Xóa dữ liệu theo yêu cầu của khách",
    hint: "Xóa mọi dữ liệu form của một email hoặc số điện thoại (kể cả hủy đăng ký nhận tin). Không hoàn tác được.",
    label: "Email hoặc số điện thoại của khách",
    submit: "Xóa dữ liệu",
    confirm: (contact: string) => `Xóa vĩnh viễn mọi dữ liệu của ${contact}?`,
    done: (total: number) => (total === 0 ? "Không có dữ liệu nào khớp." : `Đã xóa ${String(total)} dòng.`),
  },
  retention: "Dữ liệu tự xóa sau 12 tháng.",
};

/** Nhãn của các khóa API (ultravel-api `Destination`, `Service`, `Budget`). Khóa lạ thì hiện nguyên khóa. */
export const DESTINATION_LABEL: Record<string, string> = {
  "nha-trang": "Nha Trang",
  "da-lat": "Đà Lạt",
  "phu-quoc": "Phú Quốc",
};

export const BUDGET_LABEL: Record<string, string> = {
  "under-5m": "Dưới 5 triệu",
  "5m-15m": "5 – 15 triệu",
  "over-15m": "Trên 15 triệu",
  unknown: "Chưa rõ",
};

import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { ADMIN_TEXT } from "@/content/admin";

// Trang nội bộ: không index, không theo link, không có trong sitemap. Nằm ngoài nhóm (site) nên không có header,
// footer của site. Quyền do API kiểm (khóa admin), trang này không chứa dữ liệu nào khi chưa nhập khóa.
export const metadata: Metadata = {
  title: ADMIN_TEXT.title,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}

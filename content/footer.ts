import { ROUTES } from "@/lib/routes";
import { BOOKING, GUIDE_REGIONS } from "./nav";

// Footer columns and company contact. Editable content.
// CONTACT values are placeholders until the legal entity's details are confirmed.

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Cẩm nang du lịch",
    links: GUIDE_REGIONS.map((g) => ({ label: g.title, href: `${ROUTES.guides}?vung=${encodeURIComponent(g.title)}` })),
  },
  { title: "Booking", links: BOOKING.flatMap((g) => g.links) },
  {
    title: "Công ty",
    links: [
      // "Về chúng tôi" và "Chính sách" thêm lại khi có trang thật.
      { label: "Hợp tác du lịch", href: ROUTES.partner },
      { label: "Marketing du lịch", href: ROUTES.b2b },
      { label: "Liên hệ", href: ROUTES.contact },
    ],
  },
];

export const CONTACT = {
  address: "Đường Trần Phú, Nha Trang, Khánh Hòa", // placeholder
  email: "hello@ultravel.vn", // placeholder
  phone: "0900 000 000", // placeholder
};

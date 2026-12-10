import { ROUTES } from "@/lib/routes";
import { GUIDE_REGIONS } from "./nav";
import { PHOTOS } from "./photos";

// "All in one" block on the home page: what Ultravel does, then a photo with the key figures.
// Editable content (CMS-shaped). Figures marked placeholder must be replaced with real numbers.

export type ServiceIcon = "guide" | "booking" | "partner" | "marketing";
export interface Service {
  icon: ServiceIcon;
  title: string;
  text: string;
  href: string;
}

export const SERVICES: Service[] = [
  {
    icon: "guide",
    title: "Cẩm nang du lịch thực địa",
    text: "Lịch trình, quán ăn và giá vé do đội ngũ đi thử, ghi rõ ngày kiểm tra.",
    href: ROUTES.guides,
  },
  {
    icon: "booking",
    title: "Đặt tour, khách sạn & resort",
    text: "Chỉ giới thiệu nơi đã ở, đã đi; giá minh bạch, không phụ thu bất ngờ.",
    href: ROUTES.tours,
  },
  {
    icon: "partner",
    title: "Hợp tác du lịch",
    text: "Kết nối khách sạn, nhà hàng và đơn vị tour với du khách đúng nhu cầu.",
    href: ROUTES.partner,
  },
  {
    icon: "marketing",
    title: "Marketing du lịch",
    text: "Nội dung, SEO và quảng cáo cho doanh nghiệp du lịch, đo bằng lượt đặt thật.",
    href: ROUTES.b2b,
  },
];

export interface ExperienceStat {
  icon: "map" | "store" | "locals";
  value: string;
  label: string;
}

const DESTINATION_COUNT = GUIDE_REGIONS.reduce((n, g) => n + g.links.length, 0);

export const EXPERIENCE = {
  photo: PHOTOS.hub[0],
  title: "Trọn vẹn từng chuyến đi",
  sub: "Lên kế hoạch gọn hơn, đi nhẹ nhàng hơn, nhớ lâu hơn",
  stats: [
    { icon: "map", value: `${DESTINATION_COUNT}+`, label: "Điểm đến có cẩm nang" },
    { icon: "store", value: "120+", label: "Quán, khách sạn đã đi thử" }, // placeholder
    { icon: "locals", value: "12", label: "Người viết đi thực tế" }, // placeholder
  ] satisfies ExperienceStat[],
};

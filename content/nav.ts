import { ROUTES } from "@/lib/routes";
import { REGIONS, destinationPath } from "./destinations";

// Main menu. Editable content: add a destination to a region, or a type to Booking, and the
// desktop mega menu and the phone menu both pick it up.

export interface NavLink {
  label: string;
  href: string;
}
export interface NavGroup {
  title: string;
  links: NavLink[];
}
export interface NavEntry {
  label: string;
  href: string;
  groups?: NavGroup[];
}

/** Destination guides come from the region archive (content/destinations.ts), so links reach real pages. */
export const GUIDE_REGIONS: NavGroup[] = REGIONS.map((r) => ({
  title: r.label,
  links: r.places.map((d) => ({ label: d.name, href: destinationPath(d) })),
}));

export const BOOKING: NavGroup[] = [
  {
    title: "Đặt dịch vụ",
    links: [
      { label: "Tour", href: ROUTES.tours },
      { label: "Khách sạn", href: ROUTES.hotels },
      { label: "Resort", href: ROUTES.resorts },
      { label: "Nhà hàng", href: ROUTES.restaurants },
    ],
  },
];

export const MAIN_NAV: NavEntry[] = [
  { label: "Cẩm nang du lịch", href: ROUTES.guides, groups: GUIDE_REGIONS },
  { label: "Booking", href: ROUTES.hotels, groups: BOOKING },
  { label: "Hợp tác du lịch", href: ROUTES.partner },
  { label: "Marketing du lịch", href: ROUTES.b2b },
];

/** Link nhỏ ở dải trên cùng của header (màn hình rộng). */
export const UTILITY_LINKS: NavLink[] = [
  { label: "Hợp tác du lịch", href: ROUTES.partner },
  { label: "Liên hệ", href: ROUTES.contact },
];

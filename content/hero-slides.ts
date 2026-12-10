import { GUIDE_REGIONS } from "./nav";
import { PHOTOS } from "./photos";

/**
 * Home hero slides. Shaped like a CMS collection: admins add, remove, reorder or swap the photo
 * and copy of each slide; the hero renders whatever this list holds (one slide = no dots).
 * Photos: placeholders, replace before launch.
 */
export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  title: string;
  sub: string;
  cta: { label: string; href: string };
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "nha-trang",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Nha_Trang_skyline.jpg/1280px-Nha_Trang_skyline.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    alt: "Bờ biển và phố Trần Phú, Nha Trang",
    title: "Nha Trang chậm lại, nhớ lâu hơn",
    sub: "Khách sạn, tour và quán ăn đã được người địa phương đi thử, trả tiền thật và ghi rõ ngày kiểm tra giá.",
    cta: { label: "Khám phá cẩm nang", href: "/cam-nang" },
  },
  {
    id: "da-lat",
    image: PHOTOS.dest[1],
    alt: "Quảng trường Lâm Viên, Đà Lạt",
    title: "Đà Lạt se lạnh, đi đúng mùa",
    sub: "Lịch trình 4N3Đ, chỗ ở theo ngân sách và những điểm nên tránh vào cuối tuần.",
    cta: { label: "Xem lịch trình", href: "/cam-nang" },
  },
  {
    id: "phu-quoc",
    image: PHOTOS.dest[2],
    alt: "Bãi biển Phú Quốc",
    title: "Phú Quốc biển xanh, giá đã kiểm tra",
    sub: "Resort, tour cano và hải sản: Ultravel so giá giúp bạn trước khi đặt.",
    cta: { label: "Đặt tour & resort", href: "/tour" },
  },
];

const DESTINATION_COUNT = GUIDE_REGIONS.reduce((n, g) => n + g.links.length, 0);

/** Figures in the hero's bottom-right corner (shared by every slide). The second one is placeholder copy. */
export const HERO_STATS: { value: string; label: string }[] = [
  { value: `${DESTINATION_COUNT}+`, label: "Điểm đến có cẩm nang" },
  { value: "5+", label: "Năm đi thực tế" },
];

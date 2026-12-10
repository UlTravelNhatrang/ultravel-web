import { isoDate } from "@/lib/format";
import { POSTS, postPath } from "@/lib/posts";
import { STORIES } from "./catalog";
import { PHOTOS } from "./photos";

// Guide archive (/cam-nang): published posts first, then planned ones ("Sắp đăng", no link yet).
// Planned entries are placeholders: replace them as the real posts are written.

export interface BlogItem {
  title: string;
  category: string;
  date: string;
  author: string;
  excerpt: string;
  photo: string;
  /** Present only once the post has a page. */
  href?: string;
}

const PLANNED_EXTRA: BlogItem[] = [
  {
    title: "Hòn Mun mùa nào nước trong nhất?",
    category: "Điểm đến",
    date: "03.11.2026",
    author: "Ultravel",
    excerpt: "Tháng đẹp để lặn ngắm san hô, chọn tour nhóm nhỏ và những thứ nên mang theo.",
    photo: PHOTOS.place3[2],
  },
  {
    title: "Một ngày ở Hòn Tằm: đi gì, ăn gì",
    category: "Điểm đến",
    date: "01.11.2026",
    author: "Ultravel",
    excerpt: "Cano, giá vé, bãi tắm yên tĩnh và chỗ ăn trưa không bị chặt chém.",
    photo: PHOTOS.place3[1],
  },
  {
    title: "Chợ Đầm: mua quà gì, trả giá thế nào",
    category: "Mẹo",
    date: "28.10.2026",
    author: "Ultravel",
    excerpt: "Nem chua, mực một nắng, yến: hỏi giá ở mấy sạp và cách nhận ra hàng thật.",
    photo: PHOTOS.social[0],
  },
];

const published: BlogItem[] = POSTS.map((p) => ({
  title: p.title,
  category: "Lịch trình",
  date: p.updatedAt,
  author: p.author.name,
  excerpt: p.sapo,
  photo: p.cover.src,
  href: postPath(p),
}));

const planned: BlogItem[] = [
  ...STORIES.filter((s) => !POSTS.some((p) => p.title === s.title)).map((s) => ({
    title: s.title,
    category: s.category,
    date: s.date,
    author: "Ultravel",
    excerpt: s.excerpt,
    photo: s.photo,
  })),
  ...PLANNED_EXTRA,
];

/** Newest first within each group; published posts always lead. */
const byDate = (a: BlogItem, b: BlogItem) => isoDate(b.date).localeCompare(isoDate(a.date));
export const BLOG_ITEMS: BlogItem[] = [...published.sort(byDate), ...planned.sort(byDate)];

export const BLOG_CATEGORIES = ["Tất cả", ...Array.from(new Set(BLOG_ITEMS.map((i) => i.category)))];

/** A saying shown as a photo card in the middle of the grid. */
export const BLOG_QUOTE = {
  text: "Đi một ngày đàng, học một sàng khôn.",
  by: "Tục ngữ Việt Nam",
  photo: PHOTOS.hub[1],
};

export const BLOG_BANNER = {
  photo: PHOTOS.hub[2],
  title: "Cẩm nang Ultravel",
  tagline: "Đi thử, ghi thật, viết cho người đi sau",
};

export const BLOG_ABOUT = {
  photo: PHOTOS.dest[0],
  title: "Người viết Ultravel",
  text: "Người địa phương đi thử từng quán, từng tour, tự trả tiền và ghi rõ ngày kiểm tra giá trước khi viết.",
};

/** Square photo grid in the sidebar ("Ảnh từ chuyến đi"). Placeholders. */
export const BLOG_GALLERY = [
  PHOTOS.food[0],
  PHOTOS.place2[3],
  PHOTOS.tour[3],
  PHOTOS.place1[3],
  PHOTOS.place3[0],
  PHOTOS.food[5],
  PHOTOS.hub[0],
  PHOTOS.dest[1],
  PHOTOS.place2[2],
];

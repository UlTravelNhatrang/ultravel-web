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
  /** Only for published posts: planned ones have nothing to time yet. */
  readMinutes?: number;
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
  readMinutes: p.readMinutes,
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

export const BLOG_BANNER = {
  photo: PHOTOS.hub[2],
  // Dấu cách không ngắt (\u00a0) để tiêu đề không xuống dòng giữa chữ "lịch trình".
  title: "Cẩm nang Ultravel: lịch\u00a0trình và mẹo du lịch thực tế",
  tagline: "Lịch trình, chi phí, ăn gì, chơi đâu. Đội ngũ Ultravel đi thử và ghi rõ ngày cập nhật.",
};

export const BLOG_TEXT = {
  breadcrumbLabel: "Đường dẫn",
  home: "Trang chủ",
  guides: "Cẩm nang",
  categoriesLabel: "Chuyên mục",
  all: "Tất cả",
  latest: "Bài mới nhất",
  seeAll: "Xem tất cả",
  seeAllOf: (category: string) => `Xem tất cả bài ${category}`,
  readPost: "Đọc bài viết",
  readingTime: (minutes: number) => `${minutes} phút đọc`,
  soon: "Sắp đăng",
  sidebarLabel: "Gợi ý và tư vấn",
  picks: "Gợi ý đọc thêm",
  allPosts: "Xem tất cả bài viết",
};

export const BLOG_CTA = {
  title: "Cần tư vấn chuyến đi?",
  text: "Cho Ultravel biết ngày đi, số người và ngân sách. Tư vấn viên sẽ gợi ý lịch trình phù hợp.",
  button: "Liên hệ tư vấn",
};

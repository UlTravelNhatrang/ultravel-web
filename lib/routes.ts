/**
 * Places in the hub and posts in the feed that don't have their own page yet still open the
 * original demo. Point them at real routes as those pages are written.
 */
export const LEGACY_DEMO = "/legacy/layout-demo.html";
export const legacy = (view: "review" | "post") => `${LEGACY_DEMO}#${view}`;

// Chỉ ghi đường dẫn tới trang đã có: link tới trang chưa viết là link 404 (docs/stack/quy-chuan-seo.md mục 6).
export const ROUTES = {
  guides: "/cam-nang",
  hotels: "/khach-san",
  tours: "/tour",
  resorts: "/resort",
  restaurants: "/nha-hang",
  b2b: "/marketing-du-lich",
  b2bContact: "/marketing-du-lich#lien-he",
  // Hợp tác du lịch chưa có trang riêng: dẫn tới form liên hệ của trang dành cho doanh nghiệp.
  partner: "/marketing-du-lich#lien-he",
  // Khối liên hệ ở chân trang (có trên mọi trang).
  contact: "#thong-tin-lien-he",
  // Trang mẫu trong menu chuyển mẫu của Header (client component). Ghi sẵn đường dẫn thay vì tính từ nội dung:
  // import bài viết/review vào Header là gửi cả chữ của chúng xuống trình duyệt ở mọi trang. Test ở
  // lib/site-index.test.ts đối chiếu với reviewPath/postPath.
  sampleReview: "/nha-trang/uong-gi/song-xanh-cafe",
  samplePost: "/cam-nang/lich-trinh-nha-trang-3-ngay-2-dem",
} as const;

/** Đầu danh sách bài ở trang cẩm nang: link "Xem tất cả" cuộn về đây. */
export const BLOG_LIST_ID = "bai-viet";
/** Tham số URL giữ chuyên mục đang chọn ở trang cẩm nang. */
export const BLOG_CATEGORY_PARAM = "chuyen-muc";
export const blogCategoryPath = (slug: string) => `${ROUTES.guides}?${BLOG_CATEGORY_PARAM}=${slug}`;

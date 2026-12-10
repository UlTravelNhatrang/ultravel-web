// Chữ dùng cho máy đọc: metadata trang chủ, dữ liệu có cấu trúc của tổ chức, và /llms.txt.
// Cùng một sự thật phải được nói giống nhau ở trang, JSON-LD và llms.txt (docs/stack/quy-chuan-seo.md mục 7.5).

export const SITE_NAME = "Ultravel";

export const HOME_SEO = {
  title: "Du lịch Nha Trang thực tế: ăn gì, chơi đâu, giá bao nhiêu | Ultravel",
  description:
    "Cẩm nang du lịch Nha Trang do đội ngũ Ultravel đi thực tế: lịch trình, quán ăn, khách sạn, tour và giá đã kiểm tra, ghi rõ ngày cập nhật.",
};

export const ORGANIZATION = {
  description: "Cẩm nang du lịch và dịch vụ đặt tour, khách sạn ở Nha Trang, nội dung do đội ngũ đi thực tế.",
  logo: "/assets/ultravel-icon-512.png",
};

/** Phần mở đầu của /llms.txt (định dạng llmstxt.org). Danh sách trang được ghép tự động từ sitemap. */
export const LLMS = {
  summary:
    "Ultravel là cẩm nang du lịch Nha Trang bằng tiếng Việt. Mọi bài viết và review do đội ngũ đi thực tế, ghi rõ ngày cập nhật và giá đã kiểm tra.",
  pages: {
    home: "Trang chủ",
    guides: "Cẩm nang du lịch",
    b2b: "Marketing du lịch cho doanh nghiệp",
  },
  sections: {
    main: "Trang chính",
    posts: "Cẩm nang",
    reviews: "Review địa điểm",
    destinations: "Điểm đến",
  },
};

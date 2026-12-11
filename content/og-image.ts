// Ảnh chia sẻ mặc định (public/og-default.png) và chữ trên ảnh. Đổi chữ ở đây rồi chạy `npm run og-image` để dựng
// lại ảnh. Trang không có ảnh riêng nhận ảnh này qua lib/open-graph.ts.

export const OG_IMAGE = {
  path: "/og-default.png",
  width: 1200,
  height: 630,
  eyebrow: "Cẩm nang du lịch",
  headline: "Nha Trang thực tế: ăn gì, chơi đâu, giá bao nhiêu",
  sub: "Lịch trình · quán ăn · khách sạn · tour, do đội ngũ Ultravel đi thực tế",
  /** Chữ thay thế của ảnh (og:image:alt). */
  alt: "Ultravel: cẩm nang du lịch Nha Trang do đội ngũ đi thực tế",
};

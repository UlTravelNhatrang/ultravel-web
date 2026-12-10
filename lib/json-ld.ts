import { ORGANIZATION, SITE_NAME } from "@/content/seo";
import { SITE_URL, absUrl } from "./site";

/**
 * JSON cho thẻ <script type="application/ld+json">. Mọi dấu "<" được thay bằng chuỗi thoát unicode của nó (sáu ký
 * tự: gạch chéo ngược, u, 0, 0, 3, c), nên giá trị chứa "</script>" không đóng được thẻ để chèn HTML. JSON.parse đọc
 * lại vẫn ra "<" như cũ.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Trang chủ: tổ chức đứng sau site và chính website (docs/stack/quy-chuan-seo.md mục 3.6). */
export function homeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: absUrl(ORGANIZATION.logo),
      description: ORGANIZATION.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "vi",
    },
  ];
}

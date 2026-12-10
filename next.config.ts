import type { NextConfig } from "next";
import { securityHeaders } from "./lib/security-headers";

// Ảnh (tạm) lấy từ Wikimedia Commons. Lightbox ảnh dùng <img> thô nên host cũng phải có trong CSP img-src.
const IMAGE_HOSTS = ["thumb.wikimedia.org", "upload.wikimedia.org"] as const;

const mode = process.env.NODE_ENV === "development" ? "development" : "production";
// Form tư vấn gọi thẳng ultravel-api từ trình duyệt (lib/leads-api.ts), nên origin của API phải có trong connect-src.
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const apiOrigins = apiUrl ? [new URL(apiUrl).origin] : [];

const headers = securityHeaders({
  mode,
  hosts: { "img-src": IMAGE_HOSTS.map((h) => `https://${h}`), "connect-src": apiOrigins },
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Không quảng cáo framework đang dùng (docs/stack/bao-mat.md mục 5).
  poweredByHeader: false,
  // Metadata nằm sẵn trong <head> cho mọi user agent: bot AI không chạy JS vẫn đọc được title và canonical.
  htmlLimitedBots: /.*/,
  images: {
    // next/image resizes the photos and serves AVIF/WebP.
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
    formats: ["image/avif", "image/webp"],
    // Transformed images are cached for a month; the sources don't change.
    minimumCacheTTL: 2678400,
  },
  headers() {
    return Promise.resolve([
      { source: "/((?!legacy/).*)", headers },
      // Bản demo cũ trong public/legacy nạp Tailwind từ CDN nên không áp CSP của site.
      { source: "/legacy/:path*", headers: headers.filter((h) => h.key !== "Content-Security-Policy") },
    ]);
  },
};

export default nextConfig;

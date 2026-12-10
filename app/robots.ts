import type { MetadataRoute } from "next";
import { SITE_INDEXABLE, absUrl } from "@/lib/site";

// Bot tìm kiếm của trợ lý AI được ghi tên và cho phép rõ (docs/stack/quy-chuan-seo.md mục 7.1).
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
];

const PRIVATE_PATHS = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  if (!SITE_INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: absUrl("/sitemap.xml"),
  };
}

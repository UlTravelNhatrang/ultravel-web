import type { MetadataRoute } from "next";
import { indexedPages } from "@/lib/site-index";
import { SITE_INDEXABLE, absUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Staging không index nên không có sitemap.
  if (!SITE_INDEXABLE) return [];
  return indexedPages().map((p) => ({
    url: absUrl(p.path),
    ...(p.lastModified && { lastModified: p.lastModified }),
  }));
}

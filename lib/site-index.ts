import { DESTINATIONS, destinationPath } from "@/content/destinations";
import { LLMS, SITE_NAME } from "@/content/seo";
import { BOOKING_TYPES } from "./booking";
import { isoDate } from "./format";
import { POSTS, postPath, postsForDestination } from "./posts";
import { listReviews, reviewPath } from "./reviews";
import { ROUTES } from "./routes";
import { absUrl } from "./site";

/**
 * Danh sách trang được index: nguồn chung của sitemap.xml và llms.txt, cùng danh sách nội dung với
 * generateStaticParams. Thêm loại trang mới thì thêm ở đây (docs/stack/quy-chuan-seo.md mục 3.5).
 */
export type PageSection = keyof typeof LLMS.sections;

export interface IndexedPage {
  path: string;
  title: string;
  section: PageSection;
  /** yyyy-mm-dd, chỉ khi nội dung có ngày cập nhật thật. */
  lastModified?: string;
}

export function indexedPages(): IndexedPage[] {
  const main: IndexedPage[] = [
    { path: "/", title: LLMS.pages.home, section: "main" },
    { path: ROUTES.guides, title: LLMS.pages.guides, section: "main" },
    ...BOOKING_TYPES.map((t) => ({ path: t.href, title: t.title, section: "main" as const })),
    { path: ROUTES.b2b, title: LLMS.pages.b2b, section: "main" },
  ];
  const posts = POSTS.map((p) => ({
    path: postPath(p),
    title: p.title,
    section: "posts" as const,
    lastModified: isoDate(p.updatedAt),
  }));
  const reviews = listReviews().map((r) => ({ path: reviewPath(r), title: r.name, section: "reviews" as const }));
  // Điểm đến chưa có bài là trang mỏng (noindex), không đưa vào.
  const destinations = DESTINATIONS.filter((d) => postsForDestination(d.slug).length > 0).map((d) => ({
    path: destinationPath(d),
    title: d.name,
    section: "destinations" as const,
  }));
  return [...main, ...posts, ...reviews, ...destinations];
}

const SECTION_ORDER: readonly PageSection[] = ["main", "posts", "reviews", "destinations"];

/** Nội dung /llms.txt theo llmstxt.org: tiêu đề, tóm tắt, rồi link các trang theo nhóm. */
export function buildLlmsTxt(pages: readonly IndexedPage[]): string {
  const sections = SECTION_ORDER.map((key) => {
    const links = pages.filter((p) => p.section === key).map((p) => `- [${p.title}](${absUrl(p.path)})`);
    return links.length ? `## ${LLMS.sections[key]}\n\n${links.join("\n")}` : "";
  }).filter(Boolean);
  return [`# ${SITE_NAME}`, `> ${LLMS.summary}`, ...sections].join("\n\n") + "\n";
}

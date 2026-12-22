import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogFilter, type FilterOption } from "@/components/blog/BlogFilter";
import { BlogFilterFromUrl } from "@/components/blog/BlogFilterFromUrl";
import { BlogHero } from "@/components/blog/BlogHero";
import { BlogCategory, BlogOverview } from "@/components/blog/BlogSections";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { BLOG_ITEMS, BLOG_TEXT } from "@/content/blog";
import { groupByCategory } from "@/lib/blog";
import { BLOG_CATEGORY_PARAM, BLOG_LIST_ID, blogCategoryPath, ROUTES } from "@/lib/routes";
import { absUrl, breadcrumbLd } from "@/lib/site";
import { JsonLd } from "@/components/ui/JsonLd";
import { openGraph } from "@/lib/open-graph";

const TITLE = "Cẩm nang du lịch thực tế | Ultravel";
const DESCRIPTION =
  "Lịch trình, chi phí, di chuyển và mẹo thực tế cho chuyến đi. Đội ngũ Ultravel đi thử và ghi rõ ngày cập nhật.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: ROUTES.guides },
  openGraph: openGraph({ title: TITLE, description: DESCRIPTION }),
};

const JSON_LD = [
  breadcrumbLd([
    { name: "Trang chủ", path: "/" },
    { name: "Cẩm nang", path: ROUTES.guides },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Cẩm nang du lịch Ultravel",
    url: absUrl(ROUTES.guides),
    // Only published posts (planned ones have no page yet).
    hasPart: BLOG_ITEMS.flatMap((i) =>
      i.href ? [{ "@type": "Article", headline: i.title, url: absUrl(i.href) }] : [],
    ),
  },
];

const LATEST_COUNT = 3;
const PICK_COUNT = 5;
const LATEST = BLOG_ITEMS.slice(0, LATEST_COUNT);
/** Sidebar suggestions: the posts right after the ones already shown under "Bài mới nhất". */
const PICKS = BLOG_ITEMS.slice(LATEST_COUNT, LATEST_COUNT + PICK_COUNT);
const GROUPS = groupByCategory(BLOG_ITEMS);

const OPTIONS: FilterOption[] = [
  {
    slug: "",
    label: BLOG_TEXT.all,
    count: BLOG_ITEMS.length,
    href: ROUTES.guides,
    view: <BlogOverview latest={LATEST} groups={GROUPS} />,
  },
  ...GROUPS.map((g) => ({
    slug: g.slug,
    label: g.label,
    count: g.items.length,
    href: blogCategoryPath(g.slug),
    view: <BlogCategory group={g} />,
  })),
];

/** Guide archive: photo banner, category chips, latest posts, a section per category, sidebar. */
export default function GuidesPage() {
  return (
    <main id="main" className="w-full max-w-full overflow-x-clip pb-14 md:pb-20">
      <BlogHero />
      <div className="bl-wrap">
        <div id={BLOG_LIST_ID} tabIndex={-1} className="min-w-0">
          {/* The fallback is the full unfiltered list, so the prerendered HTML has every section for crawlers. */}
          <Suspense fallback={<BlogFilter label={BLOG_TEXT.categoriesLabel} options={OPTIONS} slug="" />}>
            <BlogFilterFromUrl label={BLOG_TEXT.categoriesLabel} options={OPTIONS} param={BLOG_CATEGORY_PARAM} />
          </Suspense>
        </div>
        <BlogSidebar picks={PICKS} />
      </div>
      <JsonLd data={JSON_LD} />
    </main>
  );
}

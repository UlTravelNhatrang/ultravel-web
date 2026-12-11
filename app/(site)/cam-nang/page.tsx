import type { Metadata } from "next";
import { BlogList } from "@/components/blog/BlogList";
import { BlogBanner, BlogSidebar } from "@/components/blog/BlogParts";
import { BLOG_ITEMS } from "@/content/blog";
import { ROUTES } from "@/lib/routes";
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

/** Guide archive: brush-stroke banner, category bar, featured post + two-column grid, sidebar. */
export default function GuidesPage() {
  return (
    <main id="main" className="w-full max-w-full overflow-x-clip pb-20 md:pb-28">
      <BlogBanner />
      <BlogList sidebar={<BlogSidebar />} />
      <JsonLd data={JSON_LD} />
    </main>
  );
}

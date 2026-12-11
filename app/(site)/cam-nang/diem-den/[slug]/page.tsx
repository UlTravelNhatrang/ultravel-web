import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { NOT_FOUND_META } from "@/components/layout/NotFoundView";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Photo } from "@/components/ui/Photo";
import { DESTINATIONS, REGIONS, destinationPath, getDestination } from "@/content/destinations";
import { mustFind } from "@/lib/collections";
import { isoDate } from "@/lib/format";
import { postPath, postsForDestination } from "@/lib/posts";
import { ROUTES } from "@/lib/routes";
import { breadcrumbLd } from "@/lib/site";
import { JsonLd } from "@/components/ui/JsonLd";
import { openGraph } from "@/lib/open-graph";

type Props = PageProps<"/cam-nang/diem-den/[slug]">;

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDestination((await params).slug);
  if (!d) return NOT_FOUND_META;
  const title = `Cẩm nang du lịch ${d.name} | Ultravel`;
  const description = `Lịch trình, chi phí, ăn gì, chơi đâu ở ${d.name}. Bài viết do người đi thực tế, ghi rõ ngày cập nhật.`;
  return {
    title,
    description,
    alternates: { canonical: destinationPath(d) },
    openGraph: openGraph({ title, description }),
    // Điểm đến chưa có bài là trang mỏng: không index, không vào sitemap (lib/site-index.ts dùng cùng luật).
    ...(postsForDestination(d.slug).length === 0 && { robots: { index: false, follow: true } }),
  };
}

/** Archive of guides for one destination, with the other places in its region below. */
export default function DestinationPage({ params }: Props) {
  // Params are request data under Cache Components, so the page body sits behind Suspense (same as the post page).
  return (
    <Suspense
      fallback={
        <main id="main" className="mx-auto min-h-[60vh] max-w-[1440px] px-4 pt-8 md:px-6">
          <div className="h-4 w-60 rounded-full bg-navy/10" />
        </main>
      }
    >
      <DestinationContent params={params} />
    </Suspense>
  );
}

async function DestinationContent({ params }: Pick<Props, "params">) {
  const d = getDestination((await params).slug);
  if (!d) notFound();
  const posts = postsForDestination(d.slug);
  const region = mustFind(REGIONS, (r) => r.label === d.region, `region ${d.region}`);
  const crumbs = [
    { name: "Trang chủ", path: "/" },
    { name: "Cẩm nang", path: ROUTES.guides },
    { name: d.name, path: destinationPath(d) },
  ];

  return (
    <main id="main" className="w-full max-w-full overflow-x-clip">
      <section className="mx-auto max-w-[1440px] px-4 pt-6 md:px-6 md:pt-8">
        <Breadcrumb
          items={[{ label: "Trang chủ", href: "/" }, { label: "Cẩm nang", href: ROUTES.guides }, { label: d.name }]}
        />
        <p className="hhead-eyebrow mt-8">{d.region}</p>
        <h1 className="mega mt-3 text-h1">
          Cẩm nang du lịch {d.name}
          <span className="text-orange">.</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-body-lg text-ink/80">
          Lịch trình, chi phí, ăn gì và chơi đâu ở {d.name}. Mỗi bài ghi rõ ngày cập nhật.
        </p>
      </section>

      <section className="mx-auto mt-8 max-w-[1440px] px-4 md:mt-10 md:px-6" aria-label={`Bài viết về ${d.name}`}>
        {posts.length > 0 ? (
          <div className="grid gap-[var(--card-gap)] md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.slug} href={postPath(p)} className="post-rel group">
                <Photo src={p.cover.src} alt={p.cover.alt} width={1200} height={800} className="aspect-[16/10]" />
                <span className="flex flex-col p-6">
                  <span className="caption inline-flex items-center gap-2 text-ink/70">
                    Cập nhật <time dateTime={isoDate(p.updatedAt)}>{p.updatedAt}</time> ·{" "}
                    <ClockIcon size={13} aria-hidden="true" />
                    {p.readMinutes} phút
                  </span>
                  <span className="mt-3 text-h3 text-navy transition-colors group-hover:text-blue">{p.title}</span>
                  <span className="mt-3 line-clamp-3 leading-relaxed text-ink/75">{p.sapo}</span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="soft-card max-w-[44rem] p-6 md:p-8">
            <h2 className="text-h3">Bài viết về {d.name} đang được chuẩn bị</h2>
            <p className="mt-3 text-ink/75">
              Ultravel chỉ đăng khi đã đi thực tế và kiểm tra giá. Trong lúc chờ, bạn có thể đọc cẩm nang Nha Trang hoặc
              nhắn Ultravel để hỏi trực tiếp.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={ROUTES.guides} className="btn btn-primary">
                Đọc cẩm nang Nha Trang{" "}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link href={ROUTES.b2bContact} className="btn btn-secondary">
                Hỏi Ultravel
              </Link>
            </div>
          </div>
        )}
      </section>

      <section
        className="mx-auto mb-14 mt-10 max-w-[1440px] px-4 md:mb-20 md:mt-12 md:px-6"
        aria-labelledby="cung-vung-t"
      >
        <h2 id="cung-vung-t" className="text-h2">
          Điểm đến khác ở {region.label.toLowerCase()}
          <span className="text-orange">.</span>
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {region.places
            .filter((x) => x.slug !== d.slug)
            .map((x) => (
              <li key={x.slug}>
                <Link
                  href={destinationPath(x)}
                  className="tag-chip !px-4 !py-2 !text-[15px] hover:!bg-navy hover:!text-white"
                >
                  {x.name}
                </Link>
              </li>
            ))}
        </ul>
      </section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </main>
  );
}

import type { Metadata } from "next";
import { NOT_FOUND_META } from "@/components/layout/NotFoundView";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LeadForm } from "@/components/home/LeadForm";
import { PostBody } from "@/components/post/PostBody";
import { PostHero } from "@/components/post/PostHero";
import { AuthorCard, Conclusion, MobileToc, RelatedPosts, Tags, Takeaways } from "@/components/post/PostParts";
import { PostToc } from "@/components/post/PostToc";
import { ReadingProgress } from "@/components/post/ReadingProgress";
import { plain } from "@/components/ui/Rich";
import { FaqBoard } from "@/components/ui/FaqBoard";
import { isoDate } from "@/lib/format";
import { CATEGORY_PATH, getPost, POSTS, postPath } from "@/lib/posts";
import { absUrl, breadcrumbLd } from "@/lib/site";
import type { Post } from "@/types/post";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = PageProps<"/cam-nang/[slug]">;

const ARTICLE_ID = "bai-viet";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

async function load(params: Props["params"]) {
  return getPost((await params).slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  if (!p) return NOT_FOUND_META;
  const title = `${p.title} | Ultravel`;
  return {
    title,
    description: p.sapo,
    alternates: { canonical: postPath(p) },
    openGraph: {
      type: "article",
      title,
      description: p.sapo,
      images: [p.cover.src],
      publishedTime: isoDate(p.publishedAt),
      modifiedTime: isoDate(p.updatedAt),
    },
  };
}

/** Structured data: the article, its breadcrumb and the FAQ. */
function jsonLd(p: Post) {
  const cat = CATEGORY_PATH[p.category];
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: p.title,
      description: p.sapo,
      image: [p.cover.src],
      datePublished: isoDate(p.publishedAt),
      dateModified: isoDate(p.updatedAt),
      author: { "@type": "Person", name: p.author.name },
      publisher: {
        "@type": "Organization",
        name: "Ultravel",
        url: absUrl("/"),
        logo: { "@type": "ImageObject", url: absUrl("/assets/ultravel-icon-512.png") },
      },
      mainEntityOfPage: absUrl(postPath(p)),
    },
    breadcrumbLd([
      { name: "Trang chủ", path: "/" },
      { name: cat.label, path: cat.href },
      { name: p.shortTitle, path: postPath(p) },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
      })),
    },
  ];
}

function PostSkeleton() {
  return (
    <main
      id="main"
      className="mx-auto grid max-w-[1440px] gap-6 px-4 pt-8 md:px-6"
      aria-busy="true"
      aria-label="Đang tải bài viết"
    >
      <div className="h-4 w-60 rounded-full bg-navy/10" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="grid content-end gap-4 lg:col-span-7">
          <div className="h-16 animate-pulse rounded-2xl bg-navy/10" />
          <div className="h-16 w-4/5 animate-pulse rounded-2xl bg-navy/10" />
          <div className="h-24 animate-pulse rounded-2xl bg-navy/5" />
        </div>
        <div className="aspect-[4/5] max-h-[34rem] animate-pulse rounded-[var(--card-r)] bg-navy/10 lg:col-span-5" />
      </div>
    </main>
  );
}

// The URL (which post) is read inside Suspense so the route's shell stays shared across posts.
export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: Pick<Props, "params">) {
  const p = await load(params);
  if (!p) notFound();
  const toc = [
    ...p.sections.map((s) => ({ id: s.id, label: s.title })),
    { id: "hoi-dap", label: "Câu hỏi thường gặp" },
  ];

  return (
    <>
      <main id="main" className="w-full max-w-full overflow-x-clip">
        <PostHero post={p} />

        <div className="mx-auto mt-8 grid max-w-[1440px] gap-8 px-4 md:mt-10 md:px-6 lg:grid-cols-12 lg:gap-10">
          <article
            id={ARTICLE_ID}
            className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-10 lg:col-span-8"
          >
            <Takeaways post={p} />
            <MobileToc items={toc} />
            <PostBody post={p} />
            <Conclusion post={p} />
            <section id="hoi-dap" className="post-sec" aria-labelledby="hoi-dap-t" tabIndex={-1}>
              <h2 id="hoi-dap-t" className="post-h2">
                <span className="caption" aria-hidden="true">
                  ?
                </span>
                Câu hỏi thường gặp
              </h2>
              <FaqBoard items={p.faq} byline={`${p.author.name} · ${p.author.role}`} />
            </section>
            <Tags tags={p.tags} />
            <AuthorCard post={p} />
          </article>

          {/* Contents list on top, lead form below, both pinned while reading. The pinned block is capped to the
              screen: the list scrolls inside itself and the form drops its extras on short screens (styles/post.css),
              so the form's button always stays visible. On phones only the form shows. */}
          <aside className="lg:col-span-4" aria-label="Mục lục và tư vấn">
            <div
              className="post-side grid gap-[var(--card-gap)] lg:sticky lg:flex lg:flex-col"
              style={{ top: "calc(var(--hh) + 20px)" }}
            >
              <div className="post-side-toc hidden lg:flex">
                <PostToc items={toc} articleId={ARTICLE_ID} />
              </div>
              <LeadForm />
            </div>
          </aside>
        </div>

        <RelatedPosts post={p} />
        <div className="mb-14 md:mb-20" />
        {/* Kept at the end: Next scrolls to a new page's first element, and a <script> has no position. */}
        <JsonLd data={jsonLd(p)} />
      </main>
      <ReadingProgress articleId={ARTICLE_ID} />
    </>
  );
}

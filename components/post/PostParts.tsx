import Link from "next/link";
import { ArrowRightIcon, HashIcon } from "@phosphor-icons/react/dist/ssr";
import { Photo } from "@/components/ui/Photo";
import { SmartLink } from "@/components/ui/SmartLink";
import { pad } from "@/lib/format";
import { legacy } from "@/lib/routes";
import type { Post } from "@/types/post";
import type { TocItem } from "./PostToc";

/** "Read it in 30 seconds": the three takeaways and the quick facts, before the article starts. */
export function Takeaways({ post: p }: { post: Post }) {
  return (
    <section className="post-takeaways" aria-labelledby="tom-tat-t">
      <div>
        <p id="tom-tat-t" className="caption text-[#FF8A00]">
          Đọc nhanh trong 30 giây
        </p>
        <ol className="mt-4 grid gap-4">
          {p.takeaways.map((t, i) => (
            <li key={t} className="flex gap-4">
              <span className="num w-8 shrink-0 text-2xl leading-none text-[#FF8A00]">{pad(i + 1)}</span>
              <span className="text-[16px] leading-snug text-cloud/90">{t}</span>
            </li>
          ))}
        </ol>
      </div>
      <dl className="post-facts">
        {p.facts.map((f) => (
          <div key={f.label}>
            <dt className="caption">{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Table of contents for phones and tablets, folded by default. */
export function MobileToc({ items }: { items: TocItem[] }) {
  return (
    <details className="post-mtoc soft-card lg:hidden">
      <summary>
        <span className="font-semibold">Mục lục</span>
        <span className="caption text-ink/70">{items.length} phần</span>
      </summary>
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`}>
              <span className="caption">{pad(i + 1)}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function Conclusion({ post: p }: { post: Post }) {
  return (
    <section className="post-conclusion float-in" aria-label="Kết luận">
      <p className="caption text-cloud/75">Tóm lại</p>
      <p className="mt-3 text-body-lg font-semibold [text-wrap:pretty]">{p.conclusion.text}</p>
      <Link href={p.conclusion.cta.href} className="ct-primary is-light mt-7 w-fit">
        <span className="flex-1">{p.conclusion.cta.label}</span>
        <span className="ct-primary-arr" aria-hidden="true">
          <ArrowRightIcon size={14} weight="bold" />
        </span>
      </Link>
    </section>
  );
}

export function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Từ khóa">
      {tags.map((t) => (
        <li key={t}>
          <span className="tag-chip gap-1">
            <HashIcon size={13} className="text-navy" aria-hidden="true" />
            {t}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function AuthorCard({ post: p }: { post: Post }) {
  return (
    <section id="tac-gia" className="post-author soft-card" aria-label="Tác giả">
      <span className="post-avatar is-lg" aria-hidden="true">
        {p.author.initials}
      </span>
      <div className="min-w-0">
        <p className="caption text-ink/70">Viết bởi</p>
        <p className="mt-0.5 text-xl font-extrabold tracking-[-0.02em]">{p.author.name}</p>
        <p className="mt-2 leading-relaxed text-ink/80">{p.author.bio}</p>
        <p className="caption mt-3 text-ink/70">{p.author.role} · đi thực tế, tự trả tiền</p>
      </div>
    </section>
  );
}

/** Next reads: three cards. Posts without a page yet still open the original demo. */
export function RelatedPosts({ post: p }: { post: Post }) {
  return (
    <section className="mx-auto mt-12 max-w-[1440px] px-4 md:mt-16 md:px-6" aria-labelledby="lien-quan-t">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="lien-quan-t" className="hd text-h2">
          Đọc tiếp<span className="text-orange">.</span>
        </h2>
        <Link href="/cam-nang" className="text-[15px] font-semibold text-blue hover:text-navy">
          Tất cả cẩm nang <span className="arr">→</span>
        </Link>
      </div>
      <div className="grid gap-[var(--card-gap)] sm:grid-cols-3">
        {p.related.map((r) => (
          <SmartLink key={r.title} href={r.href ?? legacy("post")} className="post-rel float-in group">
            <Photo src={r.photo} alt={r.title} width={720} height={540} className="aspect-[4/3]" />
            <span className="block p-5">
              <span className="caption text-ink/70">{r.kicker}</span>
              <span className="mt-2 block text-xl font-bold leading-snug tracking-[-0.015em] transition-colors [text-wrap:balance] group-hover:text-navy">
                {r.title}
              </span>
            </span>
          </SmartLink>
        ))}
      </div>
    </section>
  );
}

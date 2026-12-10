import Link from "next/link";
import { InfoIcon, LightbulbIcon, StarIcon } from "@phosphor-icons/react/dist/ssr";
import { Photo } from "@/components/ui/Photo";
import { getReviewBySlug, reviewPath } from "@/lib/reviews";
import type { Post, PostBlock } from "@/types/post";
import { Rich } from "@/components/ui/Rich";

function PlaceCard({ slug, note }: { slug: string; note: string }) {
  const r = getReviewBySlug(slug);
  const photo = r?.photos[0];
  if (!r) return null;
  return (
    <Link href={reviewPath(r)} className="post-place group">
      {photo ? (
        <Photo
          src={photo.src}
          alt={photo.alt}
          width={480}
          height={360}
          sizes="(max-width: 767px) 40vw, 240px"
          className="post-place-img"
        />
      ) : (
        <span className="post-place-img bg-white" aria-hidden="true" />
      )}
      <span className="flex min-w-0 flex-col justify-center p-4 md:p-5">
        <span className="caption text-[12px] text-ink/70">{note}</span>
        <span className="mt-1 text-xl font-extrabold tracking-[-0.02em] transition-colors group-hover:text-navy">
          {r.name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-ink/70">
          <span className="inline-flex items-center gap-1 font-semibold text-navy">
            <StarIcon size={14} weight="fill" className="text-orange" aria-hidden="true" />
            {r.rating.toFixed(1).replace(".", ",")}
          </span>
          · {r.kind} · Ultravel chấm {r.score.total.toFixed(1).replace(".", ",")}/5
        </span>
        <span className="caption mt-3 font-semibold">
          Xem review chi tiết <span className="arr">→</span>
        </span>
      </span>
    </Link>
  );
}

function Block({ block: b }: { block: PostBlock }) {
  switch (b.type) {
    case "p":
      return (
        <p>
          <Rich text={b.text} />
        </p>
      );
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="post-list">
          {b.items.map((t, i) => (
            <li key={i}>
              <Rich text={t} />
            </li>
          ))}
        </Tag>
      );
    }
    case "figure":
      return (
        <figure className="post-figure float-in">
          <Photo src={b.src} alt={b.alt} width={1280} height={720} className="aspect-[16/9]" />
          <figcaption className="caption">{b.caption}</figcaption>
        </figure>
      );
    case "tip":
      return (
        <aside className="post-callout is-tip">
          <span className="post-callout-ico" aria-hidden="true">
            <LightbulbIcon size={18} weight="fill" />
          </span>
          <div>
            <p className="post-callout-t caption">Mẹo thực tế</p>
            <p>
              <Rich text={b.text} />
            </p>
          </div>
        </aside>
      );
    case "note":
      return (
        <aside className="post-callout is-note">
          <span className="post-callout-ico" aria-hidden="true">
            <InfoIcon size={18} weight="bold" />
          </span>
          <div>
            <p className="post-callout-t caption">Lưu ý</p>
            <p>
              <Rich text={b.text} />
            </p>
          </div>
        </aside>
      );
    case "table":
      return (
        <div className="post-table">
          <table>
            <caption className="sr-only">{b.caption}</caption>
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((c, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {c}
                      </th>
                    ) : (
                      <td key={i} data-label={b.head[i]}>
                        {c}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "timeline":
      return (
        <ol className="post-timeline">
          {b.items.map((it, i) => (
            <li key={i}>
              <span className="post-time caption">{it.time}</span>
              <div>
                <p className="text-[1.1rem] font-bold tracking-[-0.01em]">{it.title}</p>
                <p className="mt-1 text-ink/80">
                  <Rich text={it.text} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "place":
      return <PlaceCard slug={b.review} note={b.note} />;
  }
}

/** The article: sections, each a heading and its blocks. */
export function PostBody({ post: p }: { post: Post }) {
  return (
    <div className="post-body">
      {p.sections.map((s) => (
        // tabIndex -1: the contents list moves keyboard focus here after scrolling.
        <section key={s.id} id={s.id} className="post-sec" aria-labelledby={`${s.id}-t`} tabIndex={-1}>
          <h2 id={`${s.id}-t`} className="post-h2">
            {s.title}
          </h2>
          {s.blocks.map((b, k) => (
            <Block key={k} block={b} />
          ))}
        </section>
      ))}
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { BLOG_TEXT, type BlogItem } from "@/content/blog";
import { splitLead } from "@/lib/blog";
import { isoDate } from "@/lib/format";

const CARD = {
  stacked: { className: "bl-card", sizes: "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 500px" },
  wide: { className: "bl-card bl-card-wide", sizes: "(max-width: 767px) 100vw, 520px" },
} as const;

/** One post. Planned posts have no page yet, so they carry a "Sắp đăng" label instead of a link. */
function ArticleCard({ item, variant }: { item: BlogItem; variant: keyof typeof CARD }) {
  const { className, sizes } = CARD[variant];
  return (
    <article className={className}>
      <div className="bl-img">
        <Image src={item.photo} alt="" fill sizes={sizes} />
      </div>
      <div className="bl-body">
        <span className="bl-tag">{item.category}</span>
        <h3 className="bl-title">{item.href ? <Link href={item.href}>{item.title}</Link> : item.title}</h3>
        <p className="bl-ex">{item.excerpt}</p>
        <div className="bl-meta">
          <time dateTime={isoDate(item.date)}>{item.date}</time>
          {item.readMinutes ? (
            <span className="bl-read">
              <ClockIcon size={15} aria-hidden="true" />
              {BLOG_TEXT.readingTime(item.readMinutes)}
            </span>
          ) : (
            <span>{BLOG_TEXT.soon}</span>
          )}
        </div>
        {/* The title link already covers the whole card: this line is only its visual cue. */}
        {variant === "wide" && item.href && (
          <span className="bl-more" aria-hidden="true">
            {BLOG_TEXT.readPost} <ArrowRightIcon size={15} />
          </span>
        )}
      </div>
    </article>
  );
}

/** Two-column grid. An odd count opens with a wide card so the grid never leaves a hole. */
export function ArticleGrid({ items }: { items: readonly BlogItem[] }) {
  const { lead, rest } = splitLead(items);
  return (
    <div className="bl-grid">
      {lead && <ArticleCard item={lead} variant="wide" />}
      {rest.map((item) => (
        <ArticleCard key={item.title} item={item} variant="stacked" />
      ))}
    </div>
  );
}

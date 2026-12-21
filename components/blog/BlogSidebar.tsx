import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CalendarBlankIcon, ChatCircleDotsIcon } from "@phosphor-icons/react/dist/ssr";
import { BLOG_CTA, BLOG_TEXT, type BlogItem } from "@/content/blog";
import { isoDate } from "@/lib/format";
import { BLOG_LIST_ID, ROUTES } from "@/lib/routes";
import { FilterLink } from "./FilterLink";

function Pick({ item }: { item: BlogItem }) {
  return (
    <li className="bl-pick">
      <span className="bl-pick-img">
        <Image src={item.photo} alt="" fill sizes="96px" />
      </span>
      <div className="min-w-0">
        <p className="bl-pick-cat">{item.category}</p>
        <h3 className="bl-pick-t">{item.href ? <Link href={item.href}>{item.title}</Link> : item.title}</h3>
        <p className="bl-pick-meta">
          <CalendarBlankIcon size={14} aria-hidden="true" />
          <time dateTime={isoDate(item.date)}>{item.date}</time>
          {!item.href && <span>· {BLOG_TEXT.soon}</span>}
        </p>
      </div>
    </li>
  );
}

/** Suggested posts, then a card that leads to the contact block. */
export function BlogSidebar({ picks }: { picks: readonly BlogItem[] }) {
  return (
    <aside className="bl-side" aria-label={BLOG_TEXT.sidebarLabel}>
      <section className="bl-panel" aria-labelledby="goi-y">
        <h2 id="goi-y" className="bl-panel-t">
          {BLOG_TEXT.picks}
        </h2>
        <ul>
          {picks.map((item) => (
            <Pick key={item.title} item={item} />
          ))}
        </ul>
        <FilterLink href={ROUTES.guides} scrollToId={BLOG_LIST_ID} className="bl-all">
          {BLOG_TEXT.allPosts} <ArrowRightIcon size={15} aria-hidden="true" />
        </FilterLink>
      </section>

      <section className="bl-panel bl-cta" aria-labelledby="tu-van">
        <span className="bl-cta-icon">
          <ChatCircleDotsIcon size={24} aria-hidden="true" />
        </span>
        <h2 id="tu-van" className="bl-cta-t">
          {BLOG_CTA.title}
        </h2>
        <p>{BLOG_CTA.text}</p>
        <a href={ROUTES.contact} className="btn btn-primary w-full">
          {BLOG_CTA.button} <ArrowRightIcon size={16} aria-hidden="true" />
        </a>
      </section>
    </aside>
  );
}

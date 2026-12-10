"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon, HeartIcon, LinkSimpleIcon } from "@phosphor-icons/react";
import { BLOG_CATEGORIES, BLOG_ITEMS, BLOG_QUOTE, type BlogItem } from "@/content/blog";
import { SOCIAL_LINKS } from "@/content/social-links";
import { copyText } from "@/lib/clipboard";
import { mustFind } from "@/lib/collections";
import { useSaved } from "@/lib/use-saved";
import { isoDate } from "@/lib/format";

const FACEBOOK = mustFind(SOCIAL_LINKS, (s) => s.name === "Facebook", "Facebook social link");

/** Save, share on Facebook, copy link: round buttons between two hairlines. */
function Actions({ item, href }: { item: BlogItem; href: string }) {
  const { saved, toggle } = useSaved(href);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
    };
  }, [href]);

  const url = () => new URL(href, location.origin).href;
  const copy = async () => {
    if (!(await copyText(url()))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
    }, 1800);
  };
  const facebook = () =>
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`,
      "_blank",
      "noopener,noreferrer,width=600,height=520",
    );

  return (
    <div className="bl-actions">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={`Lưu bài ${item.title}`}
        className={saved ? "is-on" : ""}
      >
        <HeartIcon size={16} weight={saved ? "fill" : "regular"} aria-hidden="true" />
      </button>
      <button type="button" onClick={facebook} aria-label="Chia sẻ lên Facebook">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path fill="currentColor" d={FACEBOOK.path} />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label="Sao chép liên kết bài viết"
        className={copied ? "is-done" : ""}
      >
        {copied ? (
          <CheckIcon size={16} weight="bold" aria-hidden="true" />
        ) : (
          <LinkSimpleIcon size={16} aria-hidden="true" />
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Đã sao chép liên kết" : ""}
      </span>
    </div>
  );
}

function Meta({ item }: { item: BlogItem }) {
  return (
    <p className="bl-meta">
      <time dateTime={isoDate(item.date)}>{item.date}</time>
      <span aria-hidden="true">|</span>
      <span>
        <i>Bởi</i> <b>{item.author}</b>
      </span>
    </p>
  );
}

/** Big first post: photo with a dark veil, everything centred on it. */
function Featured({ item }: { item: BlogItem }) {
  const body = (
    <>
      <Image src={item.photo} alt="" fill sizes="(max-width: 1023px) 100vw, 60vw" className="bl-feat-img" />
      <span className="bl-feat-body">
        <span className="bl-cat bl-cat-light">{item.category}</span>
        <span className="bl-feat-t">{item.title}</span>
        <span className="bl-feat-ex">{item.excerpt}</span>
        <span className="bl-more">{item.href ? "Đọc tiếp" : "Sắp đăng"}</span>
      </span>
    </>
  );
  return item.href ? (
    <Link href={item.href} className="bl-feat">
      {body}
    </Link>
  ) : (
    <div className="bl-feat">{body}</div>
  );
}

function Card({ item }: { item: BlogItem }) {
  const title = item.href ? <Link href={item.href}>{item.title}</Link> : item.title;
  return (
    <article className="bl-card">
      <div className="bl-img">
        {item.href ? (
          <Link href={item.href} tabIndex={-1} aria-hidden="true">
            <Image src={item.photo} alt="" fill sizes="(max-width: 767px) 100vw, 30vw" />
          </Link>
        ) : (
          <Image src={item.photo} alt="" fill sizes="(max-width: 767px) 100vw, 30vw" />
        )}
        {!item.href && <span className="bl-soon">Sắp đăng</span>}
      </div>
      <p className="bl-cat">
        <i>Trong</i> {item.category}
      </p>
      <h3 className="bl-title">{title}</h3>
      <Meta item={item} />
      <p className="bl-ex">{item.excerpt}</p>
      {item.href ? (
        <Actions item={item} href={item.href} />
      ) : (
        <div className="bl-actions bl-actions-empty" aria-hidden="true" />
      )}
    </article>
  );
}

/** Photo with a frosted band carrying a saying. */
function QuoteCard() {
  return (
    <figure className="bl-quote">
      <Image src={BLOG_QUOTE.photo} alt="" fill sizes="(max-width: 767px) 100vw, 30vw" />
      <span className="bl-quote-band">
        <blockquote>{BLOG_QUOTE.text}</blockquote>
        <figcaption>{BLOG_QUOTE.by}</figcaption>
      </span>
    </figure>
  );
}

/**
 * Category bar, then the featured post and a two-column grid (a quote card after the second post),
 * with the sidebar (rendered on the server, passed in) on the right.
 */
export function BlogList({ sidebar }: { sidebar: ReactNode }) {
  const [cat, setCat] = useState("Tất cả");
  const items = cat === "Tất cả" ? BLOG_ITEMS : BLOG_ITEMS.filter((i) => i.category === cat);
  // Chuyên mục chưa có bài thì danh sách rỗng: at(0) trả về undefined đúng thực tế (items[0] thì kiểu không có).
  const feat = items.at(0);
  const rest = items.slice(1);

  return (
    <>
      <nav className="bl-cats" aria-label="Chuyên mục">
        <ul>
          {BLOG_CATEGORIES.map((c) => (
            <li key={c}>
              <button
                type="button"
                aria-pressed={c === cat}
                onClick={() => {
                  setCat(c);
                }}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="bl-wrap">
        <div className="bl-main" aria-live="polite">
          {feat && <Featured item={feat} />}
          <div className="bl-grid">
            {rest.map((it, k) => (
              <Fragment key={it.title}>
                <Card item={it} />
                {k === 1 && cat === "Tất cả" && <QuoteCard />}
              </Fragment>
            ))}
          </div>
        </div>
        <aside className="bl-side" aria-label="Về Ultravel">
          {sidebar}
        </aside>
      </div>
    </>
  );
}

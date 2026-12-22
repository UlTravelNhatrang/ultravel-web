import Image from "next/image";
import Link from "next/link";
import { BLOG_BANNER, BLOG_TEXT } from "@/content/blog";

/** Full-width photo under a navy veil that is darkest on the left, where the breadcrumb and title sit. */
export function BlogHero() {
  return (
    <section className="bl-hero" aria-labelledby="bl-title">
      <Image src={BLOG_BANNER.photo} alt="" fill preload sizes="100vw" className="bl-hero-img" />
      <div className="bl-hero-in">
        <nav aria-label={BLOG_TEXT.breadcrumbLabel} className="bl-crumb">
          <Link href="/">{BLOG_TEXT.home}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{BLOG_TEXT.guides}</span>
        </nav>
        <h1 id="bl-title" className="bl-hero-t">
          {BLOG_BANNER.title}
        </h1>
        <p className="bl-hero-sub">{BLOG_BANNER.tagline}</p>
      </div>
    </section>
  );
}

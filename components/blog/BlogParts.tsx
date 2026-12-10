import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BLOG_ABOUT, BLOG_BANNER, BLOG_GALLERY } from "@/content/blog";
import { SOCIAL_LINKS } from "@/content/social-links";

/** Framed banner photo: dark veil, a thin inner frame like a postcard edge, white title centred. */
export function BlogBanner() {
  return (
    <section className="bl-banner" aria-labelledby="bl-title">
      <Image src={BLOG_BANNER.photo} alt="" fill preload sizes="100vw" className="bl-banner-img" />
      <div className="bl-banner-in">
        <p className="bl-kicker">Blog du lịch</p>
        <h1 id="bl-title" className="bl-brand">
          {BLOG_BANNER.title}
        </h1>
        <p className="bl-tagline">{BLOG_BANNER.tagline}</p>
        <nav aria-label="Đường dẫn" className="bl-crumb">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Cẩm nang</span>
        </nav>
      </div>
    </section>
  );
}

/** Sidebar heading centred between two hairlines. */
function SideHead({ children }: { children: ReactNode }) {
  return (
    <h2 className="bl-side-h">
      <span>{children}</span>
    </h2>
  );
}

export function BlogSidebar() {
  return (
    <div className="bl-side-in">
      <section className="bl-about">
        <span className="bl-about-photo">
          <Image src={BLOG_ABOUT.photo} alt="" fill sizes="220px" />
        </span>
        <h2 className="bl-about-t">{BLOG_ABOUT.title}</h2>
        <p>{BLOG_ABOUT.text}</p>
        <Image src="/assets/ultravel-icon-64.png" alt="Ultravel" width={36} height={36} className="bl-about-sign" />
      </section>

      <section>
        <SideHead>Theo dõi</SideHead>
        <div className="bl-follow">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              aria-label={`Ultravel trên ${s.name}`}
              style={{ "--brand": s.brand } as CSSProperties}
            >
              <svg viewBox="0 0 24 24" width={s.size > 20 ? 24 : 16} height={s.size > 20 ? 24 : 16} aria-hidden="true">
                <path fill="currentColor" d={s.path} />
              </svg>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SideHead>Ảnh từ chuyến đi</SideHead>
        <ul className="bl-gallery">
          {BLOG_GALLERY.map((src) => (
            <li key={src}>
              <Image src={src} alt="" fill sizes="110px" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

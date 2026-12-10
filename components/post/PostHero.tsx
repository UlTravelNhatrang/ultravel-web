import { ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Photo } from "@/components/ui/Photo";
import { isoDate } from "@/lib/format";
import { CATEGORY_PATH } from "@/lib/posts";
import type { Post } from "@/types/post";
import { ShareButton } from "./ShareButton";

/** Top of a post: breadcrumb, headline and standfirst on the left, cover photo on the right. */
export function PostHero({ post: p }: { post: Post }) {
  const cat = CATEGORY_PATH[p.category];
  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-6 md:px-6 md:pt-8">
      <Breadcrumb
        items={[{ label: "Trang chủ", href: "/" }, { label: cat.label, href: cat.href }, { label: p.shortTitle }]}
      />

      <div className="mt-6 grid items-center gap-8 md:mt-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className="hero-fade flex flex-wrap items-center gap-2">
            <a href={cat.href} className="post-kicker">
              {cat.label}
            </a>
            <span className="caption inline-flex items-center gap-1.5 text-ink/70">
              <ClockIcon size={14} aria-hidden="true" />
              {p.readMinutes} phút đọc
            </span>
          </p>
          <h1 className="mega mt-5 text-h1 [text-wrap:balance]">
            <span className="hero-line">
              <span>
                {p.title}
                <span className="text-orange">.</span>
              </span>
            </span>
          </h1>
          <p className="hero-fade post-sapo mt-6">{p.sapo}</p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a href="#tac-gia" className="group flex items-center gap-3">
              <span className="post-avatar" aria-hidden="true">
                {p.author.initials}
              </span>
              <span className="leading-tight">
                <span className="block font-semibold group-hover:text-navy">{p.author.name}</span>
                <span className="text-sm text-ink/70">{p.author.role}</span>
              </span>
            </a>
            <span className="hidden h-9 w-px bg-navy/15 sm:block" aria-hidden="true" />
            <p className="caption leading-relaxed text-ink/70">
              Cập nhật{" "}
              <time dateTime={isoDate(p.updatedAt)} className="font-semibold text-navy">
                {p.updatedAt}
              </time>
              <br />
              Đăng <time dateTime={isoDate(p.publishedAt)}>{p.publishedAt}</time>
            </p>
            <div className="sm:ml-auto">
              <ShareButton title={p.title} />
            </div>
          </div>
        </div>

        <figure className="relative lg:col-span-5">
          <div className="hero-img post-cover">
            <Photo
              src={p.cover.src}
              alt={p.cover.alt}
              width={1200}
              height={1400}
              priority
              className="absolute inset-0"
            />
          </div>
          <figcaption className="post-cover-cap caption">{p.cover.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

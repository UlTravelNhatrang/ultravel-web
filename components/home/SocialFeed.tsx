import Image from "next/image";
import { Carousel } from "@/components/ui/Carousel";
import { SOCIAL_LINKS } from "@/content/social-links";
import { SOCIAL_POSTS } from "@/content/social-posts";
import { HomeHead } from "./HomeHead";

const iconOf = (network: string) => SOCIAL_LINKS.find((s) => s.name === network);

/** Posts shared from Ultravel's social channels: tall photos edge to edge, the caption centred below. */
export function SocialFeed() {
  return (
    <section className="hsec" aria-labelledby="social-t">
      <div className="wrap">
        <HomeHead
          id="social-t"
          eyebrow="Từ mạng xã hội"
          title={
            <>
              Ultravel <em className="it">trên mạng xã hội</em>
            </>
          }
        />
      </div>
      <div className="dwrap soc-row">
        <Carousel label="Bài viết từ mạng xã hội">
          {SOCIAL_POSTS.map((p) => {
            const ico = iconOf(p.network);
            const body = (
              <>
                <span className="soc-card-img">
                  <Image src={p.photo} alt="" fill sizes="(max-width: 639px) 72vw, (max-width: 1023px) 38vw, 20vw" />
                  <span className="soc-card-net">
                    {ico && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={ico.path} />
                      </svg>
                    )}
                    {p.network}
                  </span>
                </span>
                <span className="soc-card-cap">{p.caption}</span>
                <span className="soc-card-meta">
                  {p.date} · {p.stat}
                  {p.href && <span className="sr-only"> (mở {p.network} trong tab mới)</span>}
                </span>
              </>
            );
            // Chưa có link bài gốc thì thẻ không phải link.
            return p.href ? (
              <a key={p.id} href={p.href} target="_blank" rel="noopener noreferrer" className="soc-card">
                {body}
              </a>
            ) : (
              <div key={p.id} className="soc-card">
                {body}
              </div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}

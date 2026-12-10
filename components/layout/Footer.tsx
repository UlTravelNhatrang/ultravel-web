import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowUpIcon,
  CaretRightIcon,
  EnvelopeSimpleIcon,
  MapPinLineIcon,
  PhoneCallIcon,
} from "@phosphor-icons/react/dist/ssr";
import { CONTACT, FOOTER_COLUMNS } from "@/content/footer";
import { SOCIAL_LINKS } from "@/content/social-links";
import { NewsletterForm } from "./NewsletterForm";

/**
 * Site footer: link columns, contact and the newsletter form; then a ruled row with the big
 * wordmark on the left and the copyright and back-to-top button on the right.
 */
export function Footer() {
  const tel = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
  return (
    <footer className="ft">
      <div className="ft-top">
        {FOOTER_COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="ft-h">{col.title}</h2>
            <ul className="ft-links">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href}>
                    <CaretRightIcon size={14} weight="bold" aria-hidden="true" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div id="thong-tin-lien-he">
          <h2 className="ft-h">Liên hệ</h2>
          <ul className="ft-contact">
            <li>
              <MapPinLineIcon size={20} aria-hidden="true" />
              <span>{CONTACT.address}</span>
            </li>
            <li>
              <EnvelopeSimpleIcon size={20} aria-hidden="true" />
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <PhoneCallIcon size={20} aria-hidden="true" />
              <a href={tel}>{CONTACT.phone}</a>
            </li>
          </ul>
          <div className="ft-social">
            {SOCIAL_LINKS.map((s) => {
              const icon = (
                <svg viewBox="0 0 24 24" width={s.size} height={s.size} aria-hidden="true">
                  <path fill="currentColor" d={s.path} />
                </svg>
              );
              const style = { "--brand": s.brand } as CSSProperties;
              return s.href ? (
                <a key={s.name} className="soc" href={s.href} aria-label={`Ultravel trên ${s.name}`} style={style}>
                  {icon}
                </a>
              ) : (
                <span key={s.name} className="soc" aria-hidden="true" style={style}>
                  {icon}
                </span>
              );
            })}
          </div>
        </div>

        <div className="ft-news-col">
          <h2 className="ft-h ft-h-lg">Nhận ưu đãi và mẹo du lịch mỗi tuần</h2>
          <p className="ft-news-p">Mã giảm giá khách sạn, tour và quán đối tác. Không spam, huỷ bất cứ lúc nào.</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="ft-brand">
        <div className="ft-brand-in">
          <Image
            src="/assets/ultravel-wordmark-reverse.svg"
            alt="Ultravel.vn"
            width={1743}
            height={272}
            sizes="(max-width: 767px) 90vw, 50vw"
            className="ft-wordmark"
          />
          <div className="ft-copy">
            <p>
              © 2026 <b>Ultravel</b>. Đã đăng ký bản quyền.
            </p>
            <a href="#main" className="ft-top-btn" aria-label="Lên đầu trang">
              <ArrowUpIcon size={22} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

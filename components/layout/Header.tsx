"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense, useEffect, useRef, useState } from "react";
import {
  BookOpenTextIcon,
  CaretDownIcon,
  ChatCircleDotsIcon,
  HandshakeIcon,
  MegaphoneIcon,
  SuitcaseRollingIcon,
  type Icon,
} from "@phosphor-icons/react";
import { REGIONS, destinationPath } from "@/content/destinations";
import { UTILITY_LINKS } from "@/content/nav";
import { BOOKING_TYPES } from "@/lib/booking";
import { msToVietnamMidnight, todayLabel } from "@/lib/format";
import { specialDay } from "@/content/special-days";
import { placeBlob } from "@/lib/motion";
import { SONG_XANH_CAFE } from "@/content/reviews/song-xanh-cafe";
import { reviewPath } from "@/lib/reviews";
import { postPath } from "@/lib/posts";
import { ROUTES } from "@/lib/routes";
import { LICH_TRINH_3N2D } from "@/content/posts/lich-trinh-nha-trang-3-ngay-2-dem";

interface NavItem {
  href: string;
  label: string;
  Icon: Icon;
  legacy?: boolean;
  menu?: "guides" | "booking";
}

const NAV: NavItem[] = [
  { href: ROUTES.guides, label: "Cẩm nang du lịch", Icon: BookOpenTextIcon, menu: "guides" },
  { href: ROUTES.tours, label: "Booking", Icon: SuitcaseRollingIcon, menu: "booking" },
  { href: ROUTES.b2bContact, label: "Hợp tác du lịch", Icon: HandshakeIcon },
  { href: ROUTES.b2b, label: "Marketing du lịch", Icon: MegaphoneIcon },
];

/** Cẩm nang mega menu: one column per region, destinations link to their archive pages. */
function GuidesMenu() {
  return (
    <div className="nd-mega">
      {REGIONS.map((r) => (
        <div key={r.key}>
          <p className="nd-h">{r.label}</p>
          <ul>
            {r.places.map((d) => (
              <li key={d.slug}>
                <Link href={destinationPath(d)} className="nd-link">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Booking menu: the three listing pages. */
function BookingMenu() {
  return (
    <ul className="nd-list">
      {BOOKING_TYPES.map((b) => (
        <li key={b.key}>
          <Link href={b.href} className="nd-item">
            <b>{b.label}</b>
            <span>{b.intro.split(".")[0]}.</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const TEMPLATES = [
  { href: "/", label: "1. Trang chủ" },
  { href: reviewPath(SONG_XANH_CAFE), label: "2. Review chi tiết" },
  { href: postPath(LICH_TRINH_3N2D), label: "3. Bài viết" },
  { href: ROUTES.b2b, label: "4. B2B" },
];

/** Demo switcher links; the page you are on is underlined. */
function TemplateLinks({ current }: { current?: string }) {
  return TEMPLATES.map((t) => (
    <Link
      key={t.href}
      href={t.href}
      className={`inline-block px-1 py-1.5 ${current === t.href ? "font-semibold underline underline-offset-2" : "hover:text-blue"}`}
    >
      {t.label}
    </Link>
  ));
}

function CurrentTemplateLinks() {
  return <TemplateLinks current={usePathname()} />;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const blobRef = useRef<HTMLSpanElement>(null);
  const todayRef = useRef<HTMLSpanElement>(null);
  const eventRef = useRef<HTMLSpanElement>(null);

  // Today's date in Nha Trang, plus the special day if there is one; rolls over at Vietnam midnight.
  useEffect(() => {
    let timer = 0;
    const paint = () => {
      const today = todayLabel(),
        event = specialDay(today);
      if (todayRef.current) todayRef.current.textContent = today;
      if (eventRef.current) {
        eventRef.current.textContent = event ? ` · ${event}` : "";
        eventRef.current.hidden = !event;
      }
      timer = window.setTimeout(paint, msToVietnamMidnight());
    };
    paint();
    return () => {
      clearTimeout(timer);
    };
  }, []);

  // --hh tracks the header's real height (resize, fonts, menu) without a window resize listener.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--hh", `${header.offsetHeight}px`);
    });
    ro.observe(header);
    return () => {
      ro.disconnect();
    };
  }, []);

  // A white bubble glides under whichever nav link you point at (CSS transition on transform/width).
  useEffect(() => {
    const nav = navRef.current,
      blob = blobRef.current;
    if (!nav || !blob) return;
    const links = [...nav.querySelectorAll<HTMLAnchorElement>(".nl")];
    const go = (el: HTMLElement) => {
      placeBlob(blob, el.offsetLeft, el.offsetWidth);
    };
    const hide = () => {
      blob.style.opacity = "0";
    };
    const handlers = links.map(
      (a) =>
        [
          a,
          () => {
            go(a);
          },
        ] as const,
    );
    handlers.forEach(([a, fn]) => {
      a.addEventListener("pointerenter", fn);
      a.addEventListener("focus", fn);
    });
    const onFocusOut = (e: FocusEvent) => {
      if (!nav.contains(e.relatedTarget as Node)) hide();
    };
    nav.addEventListener("pointerleave", hide);
    nav.addEventListener("focusout", onFocusOut);
    return () => {
      handlers.forEach(([a, fn]) => {
        a.removeEventListener("pointerenter", fn);
        a.removeEventListener("focus", fn);
      });
      nav.removeEventListener("pointerleave", hide);
      nav.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-navy bg-cloud/75 backdrop-blur-xl"
      style={{ top: "env(safe-area-inset-top,0px)" }}
    >
      {/* Telemetry strip */}
      <div className="border-b border-navy">
        <div className="caption mx-auto flex h-7 max-w-[1440px] items-center gap-6 overflow-hidden whitespace-nowrap px-4 text-[12px] md:px-6 md:text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
            <i className="live text-orange" />
            Trực tiếp
          </span>
          <span>Nha Trang 12°15&apos;N 109°11&apos;E</span>
          <span className="hidden items-center gap-2 sm:inline-flex">29°C / Nắng nhẹ</span>
          <span className="hidden md:inline">
            Ngày{" "}
            <span ref={todayRef} suppressHydrationWarning>
              21.11.2026
            </span>
            <span ref={eventRef} className="font-semibold text-navy" hidden suppressHydrationWarning />
          </span>
          <span className="ml-auto hidden items-center gap-2 lg:inline-flex">
            {UTILITY_LINKS.map((l, i) => (
              <Fragment key={l.href}>
                {i > 0 && (
                  <span aria-hidden="true" className="text-ink/40">
                    |
                  </span>
                )}
                <Link href={l.href} className="hover:text-blue">
                  {l.label}
                </Link>
              </Fragment>
            ))}
          </span>
        </div>
      </div>

      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-4 px-4 md:h-[80px] md:px-6">
        {/* Clear space (guideline 02): at least the height of the U on every side of the wordmark. */}
        <Link
          href="/"
          className="logo ml-2 mr-6 flex shrink-0 items-center md:ml-1"
          aria-label="Ultravel.vn, trang chủ"
        >
          <Image
            src="/assets/ultravel-wordmark.svg"
            alt="Ultravel.vn"
            width={1743}
            height={272}
            preload
            className="logo-wm h-6 w-auto md:h-7"
          />
        </Link>

        <nav
          ref={navRef}
          id="dnav"
          aria-label="Menu chính"
          className="relative mx-auto hidden items-center rounded-[12px] p-1.5 xl:flex"
        >
          <span ref={blobRef} className="nav-blob" aria-hidden="true" />
          {NAV.map(({ href, label, Icon, legacy: isLegacy, menu }) =>
            isLegacy ? (
              <a key={label} className="nl orig" href={href}>
                <Icon className="ico" size={17} aria-hidden="true" />
                {label}
              </a>
            ) : menu ? (
              // Dropdown opens on hover and on keyboard focus (CSS :focus-within); Escape closes it.
              <div
                key={label}
                className={`nd ${menu === "guides" ? "" : "is-anchored"}`}
                onKeyDown={(e) => {
                  if (e.key === "Escape") (document.activeElement as HTMLElement | null)?.blur();
                }}
              >
                <Link className="nl" href={href} aria-haspopup="true">
                  <Icon className="ico" size={17} aria-hidden="true" />
                  {label}
                  <CaretDownIcon className="nd-caret" size={12} weight="bold" aria-hidden="true" />
                </Link>
                <div className={`nd-panel ${menu === "guides" ? "is-mega" : ""}`}>
                  {menu === "guides" ? <GuidesMenu /> : <BookingMenu />}
                </div>
              </div>
            ) : (
              <Link key={label} className="nl" href={href}>
                <Icon className="ico" size={17} aria-hidden="true" />
                {label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <Link href={ROUTES.b2bContact} className="contact-btn hidden sm:inline-flex">
            <span className="contact-btn-ico" aria-hidden="true">
              <ChatCircleDotsIcon size={18} weight="fill" />
              <i className="contact-btn-dot" />
            </span>
            <span className="contact-btn-txt">
              <b>Liên hệ</b>
              <small>Phản hồi trong 15 phút</small>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o);
            }}
            className="burger-pill caption xl:hidden"
            aria-label="Mở menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "Đóng" : "Menu"}
          </button>
        </div>
      </div>

      <nav
        id="mnav"
        className={`${menuOpen ? "" : "hidden"} grid border-t border-navy text-[15px] font-medium xl:hidden`}
      >
        {NAV.map((l) =>
          l.menu ? (
            <details key={l.href} className="mnav-group border-b border-navy">
              <summary className="flex cursor-pointer items-center justify-between px-4 py-3">
                {l.label}
                <CaretDownIcon size={14} weight="bold" aria-hidden="true" />
              </summary>
              <div className="px-4 pb-4">
                <Link href={l.href} className="block py-2 font-semibold text-blue">
                  {l.menu === "guides" ? "Tất cả cẩm nang" : "Tất cả dịch vụ"} →
                </Link>
                {l.menu === "guides"
                  ? REGIONS.map((r) => (
                      <div key={r.key} className="mt-3">
                        <p className="caption font-semibold uppercase text-ink/70">{r.label}</p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          {r.places.map((d) => (
                            <Link key={d.slug} href={destinationPath(d)} className="py-1">
                              {d.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))
                  : BOOKING_TYPES.map((b) => (
                      <Link key={b.key} href={b.href} className="block py-2">
                        {b.label}
                      </Link>
                    ))}
              </div>
            </details>
          ) : (
            <Link key={l.href} className="border-b border-navy px-4 py-3" href={l.href}>
              {l.label}
            </Link>
          ),
        )}
      </nav>

      {/* Template switcher (only for reviewing the demo) */}
      <div className="caption flex flex-wrap items-center justify-center gap-x-3 border-t border-navy bg-white/30 px-4 py-0.5 text-[12px]">
        <span className="text-ink/70">Xem mẫu:</span>
        {/* The pathname is request data on unknown routes, so it sits behind Suspense. */}
        <Suspense fallback={<TemplateLinks />}>
          <CurrentTemplateLinks />
        </Suspense>
      </div>
    </header>
  );
}

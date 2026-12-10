"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HERO_SLIDES, HERO_STATS } from "@/content/hero-slides";
import { motionOK } from "@/lib/motion";
import { HeroSearch } from "./HeroSearch";

const AUTOPLAY_MS = 6500;

/**
 * Framed full-bleed photo hero that cross-fades between the CMS slides (content/hero-slides):
 * headline, line and button on the left, key figures bottom right, slide dots down the right edge.
 * The dark search band follows right under it. Autoplay pauses on hover, keyboard focus and for
 * reduced motion.
 */
export function HomeHero() {
  const slides = HERO_SLIDES;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  // The first slide paints immediately (it is the LCP); only later slides fade their copy in.
  const [moved, setMoved] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const many = slides.length > 1;

  useEffect(() => {
    if (!many || paused || !motionOK()) return;
    const t = setTimeout(() => {
      setMoved(true);
      setI((n) => (n + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => {
      clearTimeout(t);
    };
  }, [i, paused, many, slides.length]);

  const go = (n: number) => {
    setMoved(true);
    setI(n);
  };
  const s = slides[i];

  return (
    <section className="hh-wrap" aria-labelledby="hh-title" aria-roledescription={many ? "carousel" : undefined}>
      <div
        ref={rootRef}
        className="hh"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setPaused(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setPaused(false);
        }}
        onFocus={() => {
          setPaused(true);
        }}
        onBlur={(e) => {
          if (!rootRef.current?.contains(e.relatedTarget)) setPaused(false);
        }}
      >
        {slides.map((x, k) => (
          <Image
            key={x.id}
            src={x.image}
            alt={k === i ? x.alt : ""}
            aria-hidden={k !== i}
            fill
            preload={k === 0}
            fetchPriority={k === 0 ? "high" : "low"}
            sizes="100vw"
            className={`hh-img ${k === i ? "is-on" : ""}`}
          />
        ))}

        {/* key: the copy re-runs its fade-in when the slide changes */}
        <div key={s.id} className={`hh-copy ${moved ? "is-swap" : ""}`}>
          <h1 id="hh-title" className="hh-title">
            {s.title}
          </h1>
          <p className="hh-sub">{s.sub}</p>
          <Link href={s.cta.href} className="hh-cta">
            {s.cta.label}
          </Link>
        </div>

        <dl className="hh-stats">
          {HERO_STATS.map((st) => (
            <div key={st.label}>
              <dt className="sr-only">{st.label}</dt>
              <dd>
                <span className="hh-stat-n">{st.value}</span>
                <span className="hh-stat-l" aria-hidden="true">
                  {st.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        {many && (
          <div className="hh-dots" role="group" aria-label="Chọn ảnh">
            {slides.map((x, k) => (
              <button
                key={x.id}
                type="button"
                className={k === i ? "is-on" : ""}
                onClick={() => {
                  go(k);
                }}
                aria-label={`Ảnh ${k + 1} / ${slides.length}`}
                aria-current={k === i ? "true" : undefined}
              />
            ))}
          </div>
        )}
      </div>
      <HeroSearch />
    </section>
  );
}

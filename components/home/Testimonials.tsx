"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { PlayIcon } from "@phosphor-icons/react";
import { TESTIMONIALS } from "@/content/catalog";
import { PHOTOS } from "@/content/photos";
import { SOCIAL_LINKS } from "@/content/social-links";
import { motionOK } from "@/lib/motion";
import { HomeHead } from "./HomeHead";

const AUTOPLAY_MS = 7000;
// Placeholder photos for the mosaic (replace with real traveller photos, with their permission).
const MOSAIC = [PHOTOS.place3[0], PHOTOS.feed[3], PHOTOS.social[0], PHOTOS.place3[2]];
const VIDEO_HREF = SOCIAL_LINKS.find((s) => s.name === "YouTube")?.href ?? "#";
const BACKDROP = PHOTOS.dest[6];

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(-2)
    .join("")
    .toUpperCase();

/**
 * "Du khách nói gì": dark framed band over a dimmed landscape. One big quote at a time on the left
 * (dots switch, autoplay pauses on hover/focus), a staggered photo mosaic with a video button right.
 */
export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const t = TESTIMONIALS[i];

  useEffect(() => {
    if (paused || !motionOK() || TESTIMONIALS.length < 2) return;
    const id = setTimeout(() => {
      setI((n) => (n + 1) % TESTIMONIALS.length);
    }, AUTOPLAY_MS);
    return () => {
      clearTimeout(id);
    };
  }, [i, paused]);

  return (
    <section className="band tm" aria-labelledby="tm-t">
      <Image src={BACKDROP} alt="" fill sizes="100vw" className="tm-bg" />
      <div className="wrap">
        <HomeHead
          id="tm-t"
          eyebrow="Du khách nói gì"
          center
          title={
            <>
              Đi đúng chỗ, <em className="it">không bị hớ</em>
            </>
          }
          sub="Cảm nhận thật từ những chuyến đi cùng Ultravel"
        />

        <div className="tm-grid">
          <div
            className="tm-quote"
            onPointerEnter={() => {
              setPaused(true);
            }}
            onPointerLeave={() => {
              setPaused(false);
            }}
            onFocus={() => {
              setPaused(true);
            }}
            onBlur={() => {
              setPaused(false);
            }}
          >
            <svg className="tm-mark" viewBox="0 0 72 52" width="72" height="52" aria-hidden="true">
              <path
                d="M30 4C16 9 6 20 6 34c0 8 5 14 12 14s12-5 12-12-5-12-11-12c-1 0-2 0-3 1 2-8 8-14 16-18zM66 4C52 9 42 20 42 34c0 8 5 14 12 14s12-5 12-12-5-12-11-12c-1 0-2 0-3 1 2-8 8-14 16-18z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
            <figure key={t.name} className="tm-fig" aria-live="polite">
              <blockquote className="tm-text">{t.quote}</blockquote>
              <figcaption className="tm-who">
                <span className="tm-avatar" aria-hidden="true">
                  {initials(t.name)}
                </span>
                <span>
                  <b>{t.name}</b>
                  <span>
                    {t.from} · {t.trip}
                  </span>
                </span>
              </figcaption>
            </figure>
            <div className="tm-dots" role="group" aria-label="Chọn đánh giá">
              {TESTIMONIALS.map((x, k) => (
                <button
                  key={x.name}
                  type="button"
                  className={k === i ? "is-on" : ""}
                  onClick={() => {
                    setI(k);
                  }}
                  aria-label={`Đánh giá ${k + 1}: ${x.name}`}
                  aria-current={k === i ? "true" : undefined}
                />
              ))}
            </div>
          </div>

          <div className="tm-mosaic">
            {MOSAIC.map((src, k) => (
              <div key={src} className="tm-photo">
                <Image src={src} alt="" fill sizes="(max-width: 1023px) 50vw, 25vw" />
                {/* The last photo carries the video button */}
                {k === MOSAIC.length - 1 && (
                  <a
                    href={VIDEO_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tm-play"
                    aria-label="Xem video chuyến đi trên YouTube (tab mới)"
                  >
                    <PlayIcon size={24} weight="fill" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

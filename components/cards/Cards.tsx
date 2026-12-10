"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode } from "react";
import {
  BuildingsIcon,
  ClockIcon,
  ForkKnifeIcon,
  HeartIcon,
  MapPinIcon,
  StarIcon,
  StarHalfIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import { vnd, type Eatery, type Hotel, type TourItem } from "@/content/catalog";
import { useSaved } from "@/lib/use-saved";

const fmt = (n: number) => n.toFixed(1).replace(".", ",");

/** Five stars, rounded to the nearest half, then "4,7 (420)". */
function Stars({ value, count }: { value: number; count: number }) {
  const halves = Math.round(value * 2);
  return (
    <span className="tcard-stars">
      <span className="tcard-stars-row" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => {
          const left = halves - i * 2;
          return left >= 2 ? (
            <StarIcon key={i} size={15} weight="fill" />
          ) : left === 1 ? (
            <StarHalfIcon key={i} size={15} weight="fill" />
          ) : (
            <StarIcon key={i} size={15} />
          );
        })}
      </span>
      <b>{fmt(value)}</b>
      <span className="tcard-n">({count})</span>
      <span className="sr-only">
        {fmt(value)} trên 5 điểm, {count} đánh giá
      </span>
    </span>
  );
}

/** HeartIcon on the photo: saves the item in this browser. */
function SaveButton({ id, name }: { id: string; name: string }) {
  const { saved, toggle } = useSaved(id);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={`Lưu ${name}`}
      className={`tcard-save ${saved ? "is-on" : ""}`}
    >
      <HeartIcon size={17} weight={saved ? "fill" : "bold"} aria-hidden="true" />
    </button>
  );
}

interface CardProps {
  id: string;
  /** Trang chi tiết. Chưa có trang thì thẻ không phải link (tránh link 404). */
  href?: string;
  photo: string;
  name: string;
  badge?: string;
  rating: number;
  reviews: number;
  price: ReactNode;
  meta: { icon: ReactNode; text: string }[];
}

/**
 * Listing card: rounded photo (badge, save heart), then straight on the page a rating / price line,
 * a hairline, the title and an icon row. The photo and the title both open the item when it has a page.
 */
const CARD_SIZES = "(max-width: 639px) 80vw, (max-width: 1023px) 45vw, 24vw";

function Card({ id, href, photo, name, badge, rating, reviews, price, meta }: CardProps) {
  return (
    <article className="tcard">
      <div className="tcard-media">
        {href ? (
          <Link href={href} className="tcard-img" tabIndex={-1} aria-hidden="true">
            <Image src={photo} alt="" fill sizes={CARD_SIZES} />
          </Link>
        ) : (
          <div className="tcard-img">
            <Image src={photo} alt="" fill sizes={CARD_SIZES} />
          </div>
        )}
        {badge && <span className="tcard-badge">{badge}</span>}
        <SaveButton id={id} name={name} />
      </div>
      <div className="tcard-row">
        <Stars value={rating} count={reviews} />
        <span className="tcard-price">{price}</span>
      </div>
      <h3 className="tcard-title">{href ? <Link href={href}>{name}</Link> : name}</h3>
      <ul className="tcard-meta">
        {meta.map((m) => (
          <li key={m.text}>
            {m.icon}
            {m.text}
          </li>
        ))}
      </ul>
    </article>
  );
}

/** "từ 1.250.000đ /đêm". A discount shows as the photo badge; the old price is kept for screen readers. */
function Price({ value, old, unit }: { value: number; old?: number; unit: string }) {
  return (
    <>
      <span className="tcard-k">từ</span>
      {old && <span className="sr-only">giá cũ {vnd(old)}, nay</span>}
      <b>{vnd(value)}</b>
      <span className="tcard-k">/{unit}</span>
    </>
  );
}

const ic = { size: 15, "aria-hidden": true } as const;

// Khách sạn, resort và tour chưa có trang chi tiết: thẻ chưa là link.
export function HotelCard({ h }: { h: Hotel }) {
  return (
    <Card
      id={`stay:${h.slug}`}
      photo={h.photo}
      name={h.name}
      badge={h.badge}
      rating={h.rating}
      reviews={h.reviews}
      price={<Price value={h.price} old={h.oldPrice} unit="đêm" />}
      meta={[
        { icon: <MapPinIcon {...ic} />, text: h.area },
        { icon: <BuildingsIcon {...ic} />, text: `${h.kind} ${h.stars} sao` },
      ]}
    />
  );
}

export function TourCard({ t }: { t: TourItem }) {
  return (
    <Card
      id={`tour:${t.slug}`}
      photo={t.photo}
      name={t.title}
      badge={t.badge}
      rating={t.rating}
      reviews={t.reviews}
      price={<Price value={t.price} old={t.oldPrice} unit="khách" />}
      meta={[
        { icon: <MapPinIcon {...ic} />, text: t.area },
        { icon: <ClockIcon {...ic} />, text: t.duration },
        { icon: <UsersIcon {...ic} />, text: t.group },
      ]}
    />
  );
}

export function EateryCard({ e, href }: { e: Eatery; href?: string }) {
  return (
    <Card
      id={`food:${e.slug}`}
      href={href}
      photo={e.photo}
      name={e.name}
      rating={e.rating}
      reviews={e.reviews}
      price={
        <>
          <span className="tcard-k">khoảng</span>
          <b>{e.price}</b>
          <span className="tcard-k">/người</span>
        </>
      }
      meta={[
        { icon: <MapPinIcon {...ic} />, text: e.area },
        { icon: <ClockIcon {...ic} />, text: e.open },
        { icon: <ForkKnifeIcon {...ic} />, text: e.kind },
      ]}
    />
  );
}

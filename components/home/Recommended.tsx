"use client";

import Link from "next/link";
import { useState } from "react";
import { EateryCard, HotelCard, TourCard } from "@/components/cards/Cards";
import { HOTELS, RESORTS, RESTAURANTS, TOURS } from "@/content/catalog";
import { mustFind } from "@/lib/collections";
import { ROUTES } from "@/lib/routes";
import { HomeHead } from "./HomeHead";

/** Cards per tab: 4 columns × 2 rows on desktop. */
const PER_TAB = 8;

const TABS = [
  { key: "tour", label: "Tour", more: { href: ROUTES.tours, label: "Xem tất cả tour" } },
  { key: "hotel", label: "Khách sạn", more: { href: ROUTES.hotels, label: "Xem tất cả khách sạn" } },
  { key: "resort", label: "Resort", more: { href: ROUTES.resorts, label: "Xem tất cả resort" } },
  { key: "food", label: "Nhà hàng", more: { href: ROUTES.restaurants, label: "Xem tất cả nhà hàng" } },
] as const;
type Key = (typeof TABS)[number]["key"];

// Only Sóng Xanh has a review page so far; the other cards are not links yet.
// Chỉ quán có trang review mới là link. Ghi sẵn đường dẫn (ROUTES.sampleReview): import review vào client component
// này là gửi cả chữ của review xuống trình duyệt ở trang chủ.
const eateryHref = (slug: string) => (ROUTES.sampleReview.endsWith(`/${slug}`) ? ROUTES.sampleReview : undefined);

/** "Booking": tours, hotels, resorts and restaurants, one tab at a time. */
export function Recommended() {
  const [tab, setTab] = useState<Key>("tour");
  const t = mustFind(TABS, (x) => x.key === tab, `tab ${tab}`);

  return (
    <section className="wrap hsec" aria-labelledby="rec-t">
      <HomeHead
        id="rec-t"
        eyebrow="Booking"
        center
        title={
          <>
            Đã đi thử, <em className="it">đáng để đặt</em>
          </>
        }
        sub={<>Tour, khách sạn và nhà hàng chúng tôi đã trả tiền thật, giá ghi rõ ngày kiểm tra</>}
      />
      <div className="rtabs-wrap">
        <div className="rtabs" role="tablist" aria-label="Loại dịch vụ">
          {TABS.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              id={`rec-tab-${x.key}`}
              aria-selected={tab === x.key}
              aria-controls="rec-panel"
              onClick={() => {
                setTab(x.key);
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>
      <div id="rec-panel" role="tabpanel" aria-labelledby={`rec-tab-${tab}`} className="rgrid">
        {tab === "tour" && TOURS.slice(0, PER_TAB).map((x) => <TourCard key={x.slug} t={x} />)}
        {tab === "hotel" && HOTELS.slice(0, PER_TAB).map((h) => <HotelCard key={h.slug} h={h} />)}
        {tab === "resort" && RESORTS.slice(0, PER_TAB).map((h) => <HotelCard key={h.slug} h={h} />)}
        {tab === "food" &&
          RESTAURANTS.slice(0, PER_TAB).map((e) => <EateryCard key={e.slug} e={e} href={eateryHref(e.slug)} />)}
      </div>
      <div className="rmore">
        <Link href={t.more.href} className="rmore-btn">
          {t.more.label} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

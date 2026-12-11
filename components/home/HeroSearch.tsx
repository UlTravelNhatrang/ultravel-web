"use client";

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CaretDownIcon, PlusIcon } from "@phosphor-icons/react";
import { GUIDE_REGIONS } from "@/content/nav";
import { mustFind } from "@/lib/collections";
import { ROUTES } from "@/lib/routes";

const TYPES = [
  { key: "tour", label: "Tour", action: ROUTES.tours, cta: "Tìm tour" },
  { key: "hotel", label: "Khách sạn", action: ROUTES.hotels, cta: "Tìm khách sạn" },
  { key: "resort", label: "Resort", action: ROUTES.resorts, cta: "Tìm resort" },
  { key: "food", label: "Nhà hàng", action: ROUTES.restaurants, cta: "Tìm nhà hàng" },
] as const;
type TypeKey = (typeof TYPES)[number]["key"];

const GUESTS = [1, 2, 3, 4, 5, 6];
const DESTINATION_COUNT = GUIDE_REGIONS.reduce((n, g) => n + g.links.length, 0);

/**
 * Dark search band under the hero: "locals on duty" on the left, then where / what / how many and
 * one button. A GET form to the chosen listing (next/form keeps the query string).
 */
export function HeroSearch() {
  const [type, setType] = useState<TypeKey>("tour");
  const t = mustFind(TYPES, (x) => x.key === type, `search type ${type}`);

  return (
    <section className="hs" aria-labelledby="hs-title">
      {/* Decoration: coconut-tree cut-out (public/assets/coconut-tree.webp), wide screens only */}
      <Image
        src="/assets/coconut-tree.webp"
        alt=""
        width={750}
        height={435}
        sizes="480px"
        className="hs-palm"
        aria-hidden="true"
      />
      <div className="hs-side">
        <p className="hs-side-t">Tư vấn đang trực</p>
        <p className="hs-side-s">Hỏi đường, hỏi giá trước khi đi</p>
        <div className="hs-faces">
          <span aria-hidden="true">H</span>
          <span aria-hidden="true">M</span>
          <span aria-hidden="true">L</span>
          <Link href={ROUTES.contact} className="hs-plus" aria-label="Liên hệ tư vấn">
            <PlusIcon size={18} weight="bold" />
          </Link>
        </div>
      </div>

      <div className="hs-main">
        <h2 id="hs-title" className="hs-title">
          Tìm chuyến đi hợp với bạn
        </h2>
        <p className="hs-sub">
          Cẩm nang cho hơn <b>{DESTINATION_COUNT}+</b> điểm đến trong và ngoài nước
        </p>

        <Form action={t.action} className="hs-form">
          <label className="hs-field">
            <span className="sr-only">Điểm đến</span>
            <select name="q" defaultValue="">
              <option value="">Bạn muốn đi đâu?</option>
              {GUIDE_REGIONS.map((g) => (
                <optgroup key={g.title} label={g.title}>
                  {g.links.map((l) => (
                    <option key={l.label} value={l.label}>
                      {l.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <CaretDownIcon size={14} weight="bold" aria-hidden="true" />
          </label>
          <label className="hs-field">
            <span className="sr-only">Loại dịch vụ</span>
            <select
              value={type}
              onChange={(e) => {
                const picked = TYPES.find((t) => t.key === e.target.value);
                if (picked) setType(picked.key);
              }}
            >
              {TYPES.map((x) => (
                <option key={x.key} value={x.key}>
                  {x.label}
                </option>
              ))}
            </select>
            <CaretDownIcon size={14} weight="bold" aria-hidden="true" />
          </label>
          <label className="hs-field">
            <span className="sr-only">Số khách</span>
            <select name="guests" defaultValue="2">
              {GUESTS.map((n) => (
                <option key={n} value={n}>
                  {n === 6 ? "6+ khách" : `${n} khách`}
                </option>
              ))}
            </select>
            <CaretDownIcon size={14} weight="bold" aria-hidden="true" />
          </label>
          <button type="submit" className="hs-go">
            {t.cta}
          </button>
        </Form>
      </div>
    </section>
  );
}

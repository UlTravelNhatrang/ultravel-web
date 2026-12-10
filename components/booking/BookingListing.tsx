import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { BOOKING_TYPES, type BookingKey } from "@/lib/booking";
import { mustFind } from "@/lib/collections";

/** Listing page shell for one Booking type: title, switcher to the other types, and the card grid. */
export function BookingListing({ type, count, children }: { type: BookingKey; count: number; children: ReactNode }) {
  const t = mustFind(BOOKING_TYPES, (x) => x.key === type, `booking type ${type}`);
  return (
    <main id="main" className="w-full max-w-full overflow-x-clip">
      <section className="mx-auto max-w-[1440px] px-4 pt-6 md:px-6 md:pt-8">
        <Breadcrumb
          items={[
            { label: "Trang chủ", href: "/" },
            { label: "Booking", href: BOOKING_TYPES[0].href },
            { label: t.label },
          ]}
        />
        <p className="hhead-eyebrow mt-8">Booking</p>
        <h1 className="mega mt-3 text-h1">
          {t.title}
          <span className="text-orange">.</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-body-lg text-ink/80">{t.intro}</p>
        <nav className="rtabs mt-8" aria-label="Loại dịch vụ">
          {BOOKING_TYPES.map((x) => (
            <Link
              key={x.key}
              href={x.href}
              aria-current={x.key === type ? "page" : undefined}
              className={`inline-grid h-[38px] place-items-center rounded-[8px] px-4 text-[15px] font-semibold ${x.key === type ? "bg-navy text-white" : "text-navy/75 hover:text-navy"}`}
            >
              {x.label}
            </Link>
          ))}
        </nav>
      </section>
      <section className="mx-auto mb-14 mt-6 max-w-[1440px] px-4 md:mb-20 md:px-6" aria-label={t.label}>
        <p className="caption mb-4 text-ink/70">
          {count} {t.label.toLowerCase()} đã được đi thử
        </p>
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import { BookingListing } from "@/components/booking/BookingListing";
import { EateryCard } from "@/components/cards/Cards";
import { RESTAURANTS } from "@/content/catalog";
import { getReviewBySlug, reviewPath } from "@/lib/reviews";
import { ROUTES } from "@/lib/routes";
import { openGraph } from "@/lib/open-graph";

const TITLE = "Nhà hàng Nha Trang đã ăn thử | Ultravel";
const DESCRIPTION = "Hải sản, quán ốc, món sáng và đặc sản Nha Trang, kèm khoảng giá mỗi người đã kiểm tra.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: ROUTES.restaurants },
  openGraph: openGraph({ title: TITLE, description: DESCRIPTION }),
};

/** Quán đã có bài review thì thẻ dẫn tới bài đó. */
const eateryHref = (slug: string) => {
  const r = getReviewBySlug(slug);
  return r ? reviewPath(r) : undefined;
};

export default function Page() {
  return (
    <BookingListing type="restaurant" count={RESTAURANTS.length}>
      {RESTAURANTS.map((e) => (
        <EateryCard key={e.slug} e={e} href={eateryHref(e.slug)} />
      ))}
    </BookingListing>
  );
}

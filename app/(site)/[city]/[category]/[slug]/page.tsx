import type { Metadata } from "next";
import { NOT_FOUND_META } from "@/components/layout/NotFoundView";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRightIcon, StorefrontIcon } from "@phosphor-icons/react/dist/ssr";
import { ContactCard } from "@/components/review/ContactCard";
import { Faq } from "@/components/review/Faq";
import { Gallery } from "@/components/review/Gallery";
import { GuestReviews } from "@/components/review/GuestReviews";
import { MenuList } from "@/components/review/MenuList";
import { MobileActionBar } from "@/components/review/MobileActionBar";
import { LocationMap, Nearby } from "@/components/review/Nearby";
import { Overview } from "@/components/review/Overview";
import { PlaceHero } from "@/components/review/PlaceHero";
import { ReviewDialog } from "@/components/review/ReviewDialog";
import { ScoreBreakdown } from "@/components/review/ScoreBreakdown";
import { SectionNav } from "@/components/ui/SectionNav";
import { SimilarPlaces } from "@/components/review/SimilarPlaces";
import { CATEGORY_LABEL, CITY_LABEL, getReview, reviewParams, reviewPath } from "@/lib/reviews";
import { ROUTES } from "@/lib/routes";
import { absUrl, breadcrumbLd } from "@/lib/site";
import { plain } from "@/components/ui/Rich";
import type { Review } from "@/types/review";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = PageProps<"/[city]/[category]/[slug]">;

const SECTIONS = [
  { id: "tong-quan", label: "Tổng quan" },
  { id: "cham-diem", label: "Chấm điểm" },
  { id: "menu", label: "Menu & giá" },
  { id: "danh-gia", label: "Đánh giá" },
  { id: "vi-tri", label: "Vị trí" },
  { id: "hoi-dap", label: "Hỏi đáp" },
];

export function generateStaticParams() {
  return reviewParams();
}

async function load(params: Props["params"]) {
  const { city, category, slug } = await params;
  return getReview(city, category, slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load(params);
  if (!r) return NOT_FOUND_META;
  const title = `Review ${r.name} ${CITY_LABEL[r.city]}: giá, menu, giờ mở cửa | Ultravel`;
  const description = `${r.name}: Ultravel chấm ${r.score.total}/5 sau khi ${r.score.method.toLowerCase()}. Menu từ ${r.menu[1]?.price ?? r.menu[0].price}, ${r.kind.toLowerCase()} trên ${r.address}.`;
  return {
    title,
    description,
    alternates: { canonical: reviewPath(r) },
    openGraph: { title, description, images: [r.photos[0].src] },
  };
}

/** Structured data: the café, its rating, the breadcrumb and the FAQ. */
function jsonLd(r: Review) {
  const path = reviewPath(r);
  return [
    {
      "@context": "https://schema.org",
      "@type": "CafeOrCoffeeShop",
      name: r.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: r.address,
        addressLocality: CITY_LABEL[r.city],
        addressCountry: "VN",
      },
      telephone: r.phone,
      priceRange: r.facts.find((f) => f.label === "Mức giá")?.value,
      image: r.photos.map((p) => p.src),
      url: absUrl(path),
      aggregateRating: { "@type": "AggregateRating", ratingValue: r.rating, reviewCount: r.reviewCount, bestRating: 5 },
      openingHoursSpecification: r.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days.map((d) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]),
        opens: h.open,
        closes: h.close,
      })),
    },
    // Mirrors the visible breadcrumb (PlaceHero).
    breadcrumbLd([
      { name: "Trang chủ", path: "/" },
      { name: CITY_LABEL[r.city], path: ROUTES.places },
      { name: CATEGORY_LABEL[r.category], path: ROUTES.places },
      { name: r.kind, path: ROUTES.places },
      { name: r.name, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: r.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
      })),
    },
  ];
}

/** Quiet B2B prompt: the whole card is the link. */
function OwnerCard() {
  return (
    <Link href={ROUTES.b2b} className="owner-card group">
      <span className="owner-ico" aria-hidden="true">
        <StorefrontIcon size={22} weight="duotone" />
      </span>
      <span className="min-w-0">
        <span className="block text-[1.05rem] font-extrabold tracking-[-0.02em]">Bạn là chủ quán?</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-ink/70">
          Nhận hồ sơ, trả lời đánh giá và đưa quán lên vị trí nổi bật.
        </span>
      </span>
      <span className="owner-arr" aria-hidden="true">
        <ArrowRightIcon size={16} weight="bold" />
      </span>
    </Link>
  );
}

/** Same rhythm as the real page, so content swaps in without a jump. */
function ReviewSkeleton() {
  return (
    <main
      id="main"
      className="mx-auto grid max-w-[1440px] gap-[var(--card-gap)] px-4 pt-8 md:px-6"
      aria-busy="true"
      aria-label="Đang tải review"
    >
      <div className="h-4 w-72 rounded-full bg-navy/10" />
      <div className="grid gap-[var(--card-gap)] lg:grid-cols-12">
        <div className="soft-card h-72 animate-pulse lg:col-span-8" />
        <div className="h-72 animate-pulse rounded-[var(--card-r)] bg-navy/80 lg:col-span-4" />
      </div>
      <div className="soft-card h-[27rem] animate-pulse" />
    </main>
  );
}

// The URL (which place) is read inside Suspense so the route's shell stays shared across places.
export default function ReviewPage({ params }: Props) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <ReviewContent params={params} />
    </Suspense>
  );
}

async function ReviewContent({ params }: Pick<Props, "params">) {
  const r = await load(params);
  if (!r) notFound();

  return (
    <>
      <main id="main" className="w-full max-w-full overflow-x-clip">
        <PlaceHero review={r} />
        <Gallery photos={r.photos} total={r.photoCount} />

        <div className="mx-auto mt-8 grid max-w-[1440px] gap-8 px-4 md:px-6 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <SectionNav sections={SECTIONS} />
            {/* On phones the contact card comes first; on desktop it lives in the sticky sidebar. */}
            <div className="mt-6 lg:hidden">
              <ContactCard review={r} />
            </div>
            <Overview review={r} />
            <ScoreBreakdown review={r} />
            <MenuList review={r} />
            <GuestReviews review={r} />
            <Nearby review={r} />
            <Faq review={r} />
          </div>
          <aside className="hidden lg:col-span-4 lg:block" aria-label="Liên hệ và vị trí">
            {/* The owner card scrolls away; contact and map stay pinned. The pinned block is capped to the
                viewport and the map gives up height first, so the contact card's buttons never fall off screen. */}
            <OwnerCard />
            <div
              className="sticky mt-[var(--card-gap)] flex flex-col gap-[var(--card-gap)]"
              style={{ top: "calc(var(--hh) + 20px)", maxHeight: "calc(100svh - var(--hh) - 40px)" }}
            >
              <div className="shrink-0">
                <ContactCard review={r} />
              </div>
              <LocationMap review={r} className="min-h-36 flex-[0_1_16rem]" />
            </div>
          </aside>
        </div>

        <SimilarPlaces review={r} />
        <div className="mx-auto mt-8 max-w-[1440px] px-4 md:px-6 lg:hidden">
          <OwnerCard />
        </div>
        <div className="mx-auto mb-14 mt-8 max-w-[1440px] px-4 md:mb-20 md:px-6">
          <Link href="/" className="bx caption px-5 py-3 text-[12px] font-semibold">
            ← Về trang chủ
          </Link>
        </div>
        {/* Kept at the end: Next scrolls to a new page's first element, and a <script> has no position. */}
        <JsonLd data={jsonLd(r)} />
      </main>
      <MobileActionBar review={r} />
      <ReviewDialog placeName={r.name} />
    </>
  );
}

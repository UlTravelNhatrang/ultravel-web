import type { ReactNode } from "react";
import { MapPinIcon, ForkKnifeIcon, CameraIcon } from "@phosphor-icons/react/dist/ssr";
import { MAP_BACKGROUND, NhaTrangMap } from "@/components/ui/NhaTrangMap";
import { directionsUrl } from "@/lib/reviews";
import type { NearbyPlace, Review } from "@/types/review";
import { ReviewSection } from "./ReviewSection";

function NearbyList({ title, icon, items }: { title: string; icon: ReactNode; items: NearbyPlace[] }) {
  return (
    <div className="soft-card p-5">
      <h3 className="hd flex items-center gap-2 text-lg">
        {icon}
        {title}
      </h3>
      <ul className="mt-3 divide-y divide-navy/10">
        {items.map((n) => (
          <li key={n.name} className="flex items-baseline justify-between gap-3 py-2.5">
            <span>
              <span className="font-semibold">{n.name}</span> <span className="text-sm text-ink/70">· {n.kind}</span>
            </span>
            <span className="caption shrink-0 text-ink/70">{n.distance}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The place on the shared illustrated map, with its address and a Google Maps link. */
export function LocationMap({ review: r, className = "" }: { review: Review; className?: string }) {
  return (
    <div className={`soft-card relative overflow-hidden ${className}`} style={{ background: MAP_BACKGROUND }}>
      <NhaTrangMap
        pins={[{ x: r.map.x, y: r.map.y, label: "★", active: true }]}
        label={`Vị trí ${r.name} trên bản đồ minh họa`}
        className="absolute inset-x-0 bottom-12 top-0 h-[calc(100%-3rem)] w-full"
      />
      <div className="caption absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-[10px] bg-white/90 py-1.5 pl-4 pr-1.5">
        <span className="inline-flex items-center gap-1.5 truncate text-ink/70">
          <MapPinIcon size={14} aria-hidden="true" />
          {r.address}
        </span>
        <a
          href={directionsUrl(r)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-[8px] bg-white px-3 py-1.5 font-semibold text-navy hover:bg-navy hover:text-white"
        >
          Google Maps <span className="arr">→</span>
        </a>
      </div>
    </div>
  );
}

/** What is within walking distance. On desktop the map sits in the sidebar; on phones it opens this section. */
export function Nearby({ review: r }: { review: Review }) {
  return (
    <ReviewSection id="vi-tri" title="Vị trí & xung quanh">
      <LocationMap review={r} className="mb-[var(--card-gap)] min-h-[20rem] lg:hidden" />
      <div className="grid gap-[var(--card-gap)] md:grid-cols-2">
        <NearbyList
          title="Quán ăn gần đây"
          icon={<ForkKnifeIcon size={18} aria-hidden="true" />}
          items={r.nearbyFood}
        />
        <NearbyList
          title="Điểm tham quan gần đây"
          icon={<CameraIcon size={18} aria-hidden="true" />}
          items={r.nearbySights}
        />
      </div>
    </ReviewSection>
  );
}

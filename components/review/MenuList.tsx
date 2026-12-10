import type { Review } from "@/types/review";
import { ReviewSection } from "./ReviewSection";

export function MenuList({ review: r }: { review: Review }) {
  return (
    <ReviewSection
      id="menu"
      title="Menu & giá"
      aside={<span className="stamp caption">Giá kiểm tra {r.menuCheckedAt}</span>}
    >
      <ul className="soft-card divide-y divide-navy/10 px-5 md:px-6">
        {r.menu.map((m) => (
          <li key={m.item} className="flex items-baseline gap-4 py-4">
            <span className="font-semibold">{m.item}</span>
            {m.note && <span className="caption font-semibold text-navy">{m.note}</span>}
            <span className="flex-1 translate-y-[-4px] border-b border-dotted border-navy/20" aria-hidden="true" />
            <span className="caption text-[14px] font-semibold tabular-nums">{m.price}</span>
          </li>
        ))}
      </ul>
    </ReviewSection>
  );
}

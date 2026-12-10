import type { Review } from "@/types/review";
import { ReviewSection } from "./ReviewSection";

export function Overview({ review: r }: { review: Review }) {
  return (
    <ReviewSection id="tong-quan" title="Tổng quan">
      <p className="max-w-[62ch] text-[17px] leading-relaxed text-ink/85">{r.intro}</p>
      <dl className="mt-6 grid gap-[var(--card-gap)] sm:grid-cols-2">
        {r.facts.map((f) => (
          <div key={f.label} className="soft-card p-4">
            <dt className="caption text-ink/70">{f.label}</dt>
            <dd className="mt-1 font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Đặc điểm">
        {r.tags.map((t) => (
          <li key={t} className="tag-chip">
            {t}
          </li>
        ))}
      </ul>
    </ReviewSection>
  );
}

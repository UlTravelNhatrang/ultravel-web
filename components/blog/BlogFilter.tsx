import type { ReactNode } from "react";
import { FilterLink } from "./FilterLink";

export interface FilterOption {
  /** Empty for "all posts". */
  slug: string;
  label: string;
  count: number;
  href: string;
  /** Server-rendered list shown while this option is chosen. */
  view: ReactNode;
}

/** Category chips with post counts, then the chosen list. An unknown slug falls back to the first option. */
export function BlogFilter({ label, options, slug }: { label: string; options: FilterOption[]; slug: string }) {
  const active = options.find((o) => o.slug === slug) ?? options.at(0);
  return (
    <>
      <nav aria-label={label}>
        <ul className="bl-chips">
          {options.map((o) => (
            <li key={o.slug}>
              <FilterLink href={o.href} current={o === active} className="bl-chip">
                {o.label} <span className="bl-count">{o.count}</span>
              </FilterLink>
            </li>
          ))}
        </ul>
      </nav>
      {active?.view}
    </>
  );
}

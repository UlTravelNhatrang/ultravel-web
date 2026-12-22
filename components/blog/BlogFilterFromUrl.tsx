"use client";

import { useSearchParams } from "next/navigation";
import { BlogFilter, type FilterOption } from "./BlogFilter";

interface Props {
  label: string;
  options: FilterOption[];
  /** Query parameter that holds the chosen category. */
  param: string;
}

/** Reads the category from the URL, so a filtered list can be shared and the back button works. */
export function BlogFilterFromUrl({ label, options, param }: Props) {
  const slug = useSearchParams().get(param) ?? "";
  return <BlogFilter label={label} options={options} slug={slug} />;
}

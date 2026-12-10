"use client";

import { ErrorView } from "@/components/layout/ErrorView";

/** Lỗi khi render một trang: header và footer (layout của (site)) vẫn còn. */
export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorView onRetry={retry} />;
}

"use client";

import { ErrorView } from "@/components/layout/ErrorView";
import { ERROR_PAGE } from "@/content/errors";
import "./globals.css";

/** Lỗi ở layout gốc: file này thay cả layout nên tự dựng <html> và <body>. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="vi">
      <body>
        <title>{ERROR_PAGE.documentTitle}</title>
        <ErrorView onRetry={retry} />
      </body>
    </html>
  );
}

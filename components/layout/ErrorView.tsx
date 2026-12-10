import Link from "next/link";
import { ERROR_PAGE } from "@/content/errors";

/** Nội dung trang lỗi: thông báo chung, nút thử lại và link về trang chủ. */
export function ErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <main id="main" className="mx-auto min-h-[60vh] w-full max-w-[1440px] px-4 py-16 md:px-6 md:py-24">
      <p className="caption text-navy">{ERROR_PAGE.eyebrow}</p>
      <h1 className="mega mt-4 text-h1">
        {ERROR_PAGE.title}
        <span className="text-orange">.</span>
      </h1>
      <p className="mt-5 max-w-[48ch] text-[1.1rem] leading-relaxed text-ink/80">{ERROR_PAGE.text}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onRetry} className="btn btn-primary">
          {ERROR_PAGE.retry}
        </button>
        <Link href="/" className="btn btn-secondary">
          {ERROR_PAGE.home}
        </Link>
      </div>
    </main>
  );
}

import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * Everything around a public page: skip link, header and footer. Used by the (site) layout and by the
 * root 404 page. No cursor, smooth-scroll or page-transition scripts: native scrolling and CSS only.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="caption sr-only bg-navy px-4 py-2 text-cloud focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70]"
      >
        Bỏ qua đến nội dung
      </a>
      <Header />
      {children}
      <Footer />
    </>
  );
}

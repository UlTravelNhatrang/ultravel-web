"use client";

import type { MouseEvent, ReactNode } from "react";

interface Props {
  href: string;
  className: string;
  children: ReactNode;
  current?: boolean;
  label?: string;
  /** Element to scroll to and focus after switching, for links placed far from the list. */
  scrollToId?: string;
}

const opensElsewhere = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/**
 * Link that switches the category on the guide page. Every list is already in the page, so it only changes the URL
 * (Next feeds pushState to useSearchParams) instead of asking the server and waiting. Still a real link: it opens in
 * a new tab and works before JavaScript loads.
 */
export function FilterLink({ href, className, children, current, label, scrollToId }: Props) {
  const onClick = (e: MouseEvent) => {
    if (opensElsewhere(e)) return;
    e.preventDefault();
    if (!current) window.history.pushState(null, "", href);
    const target = scrollToId ? document.getElementById(scrollToId) : null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView();
  };
  return (
    <a
      href={href}
      onClick={onClick}
      className={className}
      aria-current={current ? "page" : undefined}
      aria-label={label}
    >
      {children}
    </a>
  );
}

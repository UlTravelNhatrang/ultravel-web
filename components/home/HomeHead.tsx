import Link from "next/link";
import type { ReactNode } from "react";

interface Props {
  id: string;
  eyebrow: string;
  title?: ReactNode;
  /** One line under a centred title. */
  sub?: ReactNode;
  link?: { href: string; label: string };
  /** Centred heading (title and sub stacked in the middle; put the link elsewhere). */
  center?: boolean;
}

/**
 * Section heading: small eyebrow, title (put the accent phrase in <em className="it">), optional link right.
 * Without a title the eyebrow becomes the heading itself.
 */
export function HomeHead({ id, eyebrow, title, sub, link, center = false }: Props) {
  return (
    <div className={`hhead ${title ? "" : "is-solo"} ${center ? "is-center" : ""}`}>
      {title ? (
        <div>
          <p className="hhead-eyebrow">{eyebrow}</p>
          <h2 id={id} className="hhead-title">
            {title}
          </h2>
          {sub && <p className="hhead-sub">{sub}</p>}
        </div>
      ) : (
        <h2 id={id} className="hhead-eyebrow">
          {eyebrow}
        </h2>
      )}
      {link && (
        <Link href={link.href} className="hhead-link">
          {link.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { TOP_DESTINATIONS } from "@/content/catalog";
import { ROUTES } from "@/lib/routes";
import { HomeHead } from "./HomeHead";

// Mosaic slots, in order: tall, two stacked, wide, two stacked. Wider slots get bigger images.
const SIZES = [
  "(max-width: 1023px) 50vw, 20vw",
  "(max-width: 1023px) 50vw, 20vw",
  "(max-width: 1023px) 50vw, 20vw",
  "(max-width: 1023px) 50vw, 40vw",
  "(max-width: 1023px) 50vw, 20vw",
  "(max-width: 1023px) 50vw, 20vw",
];

// The first destination (the home city) takes the wide centre slot.
const SLOT_ORDER = [1, 2, 3, 0, 4, 5];

/** Six destinations in an edge-to-edge photo mosaic, name and region centred at the bottom of each. */
export function TopDestinations() {
  return (
    <section className="hsec" aria-labelledby="dest-t">
      <div className="wrap">
        <HomeHead
          id="dest-t"
          eyebrow="Điểm đến"
          title={
            <>
              Nơi Ultravel <em className="it">biết rõ nhất</em>
            </>
          }
          link={{ href: ROUTES.places, label: "Tất cả điểm đến" }}
        />
      </div>
      <div className="dwrap">
        <div className="dgrid">
          {SLOT_ORDER.map((k) => TOP_DESTINATIONS[k])
            .filter(Boolean)
            .map((d, i) => (
              <Link key={d.name} href={`${ROUTES.places}?q=${encodeURIComponent(d.name)}`} className="dcard">
                <Image src={d.photo} alt="" fill sizes={SIZES[i]} />
                <div className="dcard-body">
                  <h3 className="dcard-name">{d.name}</h3>
                  <p className="dcard-region">
                    {d.region} · {d.posts} bài viết
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}

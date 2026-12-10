import Image from "next/image";
import Link from "next/link";
import type { Icon } from "@phosphor-icons/react";
import {
  BookOpenTextIcon,
  HandshakeIcon,
  MapTrifoldIcon,
  MegaphoneIcon,
  StorefrontIcon,
  SuitcaseRollingIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import { EXPERIENCE, SERVICES, type ExperienceStat, type ServiceIcon } from "@/content/home-services";
import { HomeHead } from "./HomeHead";

const SERVICE_ICON: Record<ServiceIcon, Icon> = {
  guide: BookOpenTextIcon,
  booking: SuitcaseRollingIcon,
  partner: HandshakeIcon,
  marketing: MegaphoneIcon,
};
const STAT_ICON: Record<ExperienceStat["icon"], Icon> = {
  map: MapTrifoldIcon,
  store: StorefrontIcon,
  locals: UsersThreeIcon,
};

/**
 * "All in one": four services in a row, then a full-width photo whose top edge is cut into a
 * sea wave, with a frosted-glass panel of key figures over it.
 */
export function AllInOne() {
  return (
    <section className="hsec aio" aria-labelledby="aio-t">
      <div className="wrap">
        <HomeHead
          id="aio-t"
          eyebrow="Ultravel làm gì"
          center
          title={
            <>
              Một nơi, <em className="it">đủ cho cả chuyến đi</em>
            </>
          }
          sub="Từ đọc cẩm nang, đặt chỗ đến hợp tác và quảng bá du lịch"
        />
        <ul className="aio-list">
          {SERVICES.map((s) => {
            const Ico = SERVICE_ICON[s.icon];
            return (
              <li key={s.title}>
                <Link href={s.href} className="aio-item">
                  <span className="aio-head">
                    <span className="aio-ico" aria-hidden="true">
                      <Ico size={30} weight="light" />
                    </span>
                    <span className="aio-title">{s.title}</span>
                  </span>
                  <span className="aio-text">{s.text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="aio-photo">
        <Image src={EXPERIENCE.photo} alt="" fill sizes="100vw" className="aio-img" />
        <div className="aio-glass">
          <h3 className="aio-glass-t">{EXPERIENCE.title}</h3>
          <p className="aio-glass-s">{EXPERIENCE.sub}</p>
          <ul className="aio-stats">
            {EXPERIENCE.stats.map((st) => {
              const Ico = STAT_ICON[st.icon];
              return (
                <li key={st.label}>
                  <Ico size={44} weight="light" aria-hidden="true" />
                  <p>
                    <span className="aio-stat-n">{st.value}</span>
                    <span className="aio-stat-l">{st.label}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

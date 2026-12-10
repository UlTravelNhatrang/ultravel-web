import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { STATS } from "@/content/b2b";

const CHECKS = ["Hiểu thị trường Nha Trang", "Có kênh truyền thông riêng", "Báo cáo KPI mỗi tháng"];

/** 90-day report: three headline metrics and a growth line that draws itself in. */
function ReportCard() {
  return (
    <div className="b2b-report hero-fade" aria-label="Báo cáo hiệu quả 90 ngày">
      <div className="flex items-center justify-between gap-3">
        <p className="font-extrabold tracking-[-0.02em]">Báo cáo 90 ngày</p>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[
          ["+180%", "Chỉ đường"],
          ["+95%", "Cuộc gọi"],
          ["Top 3", "Từ khóa Maps"],
        ].map(([v, l]) => (
          <div key={l} className="b2b-metric">
            <dt className="caption">{l}</dt>
            <dd className="num">{v}</dd>
          </div>
        ))}
      </dl>
      <svg viewBox="0 0 400 130" className="mt-5 w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="b2b-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FF8A00" stopOpacity=".28" />
            <stop offset="1" stopColor="#FF8A00" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[30, 65, 100].map((y) => (
          <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="rgb(7 50 125/.08)" />
        ))}
        <path
          d="M0 112 L60 104 L120 96 L180 84 L240 60 L300 42 L360 24 L400 14 L400 130 L0 130Z"
          fill="url(#b2b-area)"
          className="b2b-area"
        />
        <polyline points="0,112 400,98" fill="none" stroke="rgb(7 50 125/.25)" strokeWidth="2" strokeDasharray="5 6" />
        <polyline
          className="b2b-line"
          points="0,112 60,104 120,96 180,84 240,60 300,42 360,24 400,14"
          fill="none"
          stroke="#FF8A00"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
        />
        <circle cx="400" cy="14" r="6" fill="#FF8A00" stroke="#fff" strokeWidth="3" className="b2b-dot" />
      </svg>
      <div className="caption mt-2 flex justify-between text-ink/70">
        <span>Tháng 1</span>
        <span>Tháng 2</span>
        <span>Tháng 3</span>
      </div>
      <p className="caption mt-3 flex items-center gap-4 text-ink/70">
        <span className="inline-flex items-center gap-1.5">
          <i className="h-[3px] w-4 rounded bg-orange" />
          Sau khi làm
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-4 border-t-2 border-dashed border-navy/30" />
          Trước đó
        </span>
      </p>
    </div>
  );
}

/** Navy opening band: the pitch, two actions, the sample report, then the headline figures. */
export function B2BHero() {
  return (
    <section className="b2b-hero" aria-labelledby="b2b-title">
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 pb-6 pt-8 md:px-6 md:pt-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="hero-fade caption text-orange">Ultravel Marketing · Đối tác du lịch Nha Trang</p>
          <h1 id="b2b-title" className="mega mt-5 text-h1">
            <span className="hero-line">
              <span>Thêm khách thật</span>
            </span>
            <span className="hero-line">
              <span>cho quán, khách sạn</span>
            </span>
            <span className="hero-line">
              <span>
                và tour của bạn<span className="text-[#FF8A00]">.</span>
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-6 max-w-[52ch] text-[1.1rem] leading-relaxed text-cloud/75">
            SEO, Google Maps, review, quảng cáo, website, ấn phẩm và OTA. Một đội ngũ ở Nha Trang, một báo cáo KPI rõ
            ràng mỗi tháng.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3">
            <a href="#lien-he" className="ct-primary is-accent pr-1.5">
              <span>Nhận audit miễn phí</span>
              <span className="ct-primary-arr" aria-hidden="true">
                <ArrowRightIcon size={14} weight="bold" />
              </span>
            </a>
            <a href="#bang-gia" className="b2b-ghost">
              Xem bảng giá
            </a>
          </div>
          <ul className="hero-fade mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-cloud/75">
            {CHECKS.map((c) => (
              <li key={c} className="inline-flex items-center gap-2">
                <CheckIcon size={15} weight="bold" className="text-[#FF8A00]" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <ReportCard />
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pb-10 md:px-6 md:pb-14">
        <dl className="b2b-stats">
          {STATS.map((s) => (
            // dt comes first in the markup (valid <dl>); CSS shows the number above the label.
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd className="num">
                <span data-count={s.value}>{s.value}</span>
                {s.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

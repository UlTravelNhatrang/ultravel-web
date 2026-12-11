"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { StarIcon, XIcon } from "@phosphor-icons/react";
import { REVIEW_FORM, TRAVELLERS, type TravellerCode } from "@/content/review-form";
import { formText } from "@/lib/form-data";
import { NAME_MAX_CHARS, REVIEW_BODY_MAX_CHARS, REVIEW_BODY_MIN_CHARS, type FormResult } from "@/lib/form-result";
import { submitReview } from "@/lib/forms-api";

interface Errors {
  stars?: boolean;
  name?: boolean;
  text?: boolean;
}
const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const T = REVIEW_FORM;

const travellerCode = (value: string): TravellerCode =>
  TRAVELLERS.find((t) => t.value === value)?.value ?? TRAVELLERS[0].value;

/** Câu báo lỗi dưới nút gửi; thành công thì form được thay bằng lời cảm ơn. */
function failMessage(result: Exclude<FormResult, { kind: "ok" }>): string {
  switch (result.kind) {
    case "invalid":
      return result.message;
    case "rate-limited":
      return T.rateLimited;
    case "failed":
      return T.failed;
  }
}

/**
 * "Viết đánh giá" form in a native <dialog>. Any element with [data-open-review] opens it,
 * so the hero, the reviews section and the phone bar share one form.
 * Gửi tới ultravel-api (POST /reviews): API lưu chờ duyệt, người duyệt chép bài đạt vào content/reviews/.
 */
export function ReviewDialog({ placeName, place }: { placeName: string; place: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);

  useEffect(() => {
    const open = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-open-review]")) return;
      e.preventDefault();
      setResult(null);
      setErrors({});
      ref.current?.showModal();
    };
    document.addEventListener("click", open);
    // Dấu cho CSS (nút hết mờ) và cho test (bấm sau khi nút đã chạy được), xem styles/review.css.
    document.documentElement.dataset.reviewReady = "";
    return () => {
      document.removeEventListener("click", open);
      delete document.documentElement.dataset.reviewReady;
    };
  }, []);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = formText(data, "name");
    const body = formText(data, "text");
    const next: Errors = { stars: stars === 0, name: !name, text: body.length < REVIEW_BODY_MIN_CHARS };
    setErrors(next);
    setResult(null);
    if (next.stars || next.name || next.text) return;

    setSending(true);
    const res = await submitReview({ place, stars, name, traveller: travellerCode(formText(data, "type")), body });
    setSending(false);
    setResult(res);
    if (res.kind === "ok") {
      form.reset();
      setStars(0);
    }
  };

  return (
    <dialog
      ref={ref}
      className="rv-dialog"
      aria-labelledby="rv-dialog-title"
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="caption text-ink/70">{placeName}</p>
            <h2 id="rv-dialog-title" className="hd mt-1 text-h2">
              {T.title}
              <span className="text-orange">.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="lb-btn !bg-navy/5 !text-ink"
            aria-label={T.close}
          >
            <XIcon size={18} />
          </button>
        </div>

        {result?.kind === "ok" ? (
          <div className="lead-ok mt-6 !text-ink" role="status">
            {T.sent}
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="bx caption mt-4 block px-5 py-2.5 text-[12px] font-semibold"
            >
              {T.close}
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={(e) => void onSubmit(e)} className="mt-6 grid gap-5" aria-busy={sending}>
            <fieldset disabled={sending}>
              <legend className="caption mb-2 text-ink/70">{T.starsLegend}</legend>
              <div
                className="flex gap-1"
                onMouseLeave={() => {
                  setHover(0);
                }}
              >
                {STAR_VALUES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="star-pick"
                    aria-label={T.starLabel(n)}
                    aria-pressed={stars === n}
                    onMouseEnter={() => {
                      setHover(n);
                    }}
                    onClick={() => {
                      setStars(n);
                      setErrors((x) => ({ ...x, stars: false }));
                    }}
                  >
                    <StarIcon size={30} weight={(hover || stars) >= n ? "fill" : "regular"} />
                  </button>
                ))}
              </div>
              {errors.stars && <p className="form-err">{T.starsError}</p>}
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="caption text-ink/70">{T.nameLabel}</span>
                <input
                  id="rv-name"
                  name="name"
                  className="field"
                  autoComplete="name"
                  maxLength={NAME_MAX_CHARS}
                  readOnly={sending}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <span className="form-err">{T.nameError}</span>}
              </label>
              <label className="grid gap-1.5">
                <span className="caption text-ink/70">{T.travellerLabel}</span>
                <select id="rv-type" name="type" className="field" disabled={sending}>
                  {TRAVELLERS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="grid gap-1.5">
              <span className="caption text-ink/70">{T.bodyLabel}</span>
              <textarea
                id="rv-text"
                name="text"
                rows={4}
                className="field resize-y"
                placeholder={T.bodyPlaceholder}
                maxLength={REVIEW_BODY_MAX_CHARS}
                readOnly={sending}
                aria-invalid={!!errors.text}
              />
              {errors.text && <span className="form-err">{T.bodyError(REVIEW_BODY_MIN_CHARS)}</span>}
            </label>
            <button className="lead-cta" disabled={sending}>
              <span>{sending ? T.sending : T.submit}</span>
              <span className="arr" aria-hidden="true">
                →
              </span>
            </button>
            {result && (
              <p className="form-err" role="alert">
                {failMessage(result)}
              </p>
            )}
          </form>
        )}
      </div>
    </dialog>
  );
}

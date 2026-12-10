"use client";

import { useState, type SubmitEvent } from "react";
import { LEAD_DESTINATIONS, LEAD_FIELDS, LEAD_TEXT, type LeadField } from "@/content/lead-form";
import { formText } from "@/lib/form-data";
import { LEAD_CONTACT_MAX_CHARS, LEAD_NAME_MAX_CHARS, type LeadResult } from "@/lib/lead-result";
import { submitLead } from "@/lib/leads-api";

const MAX_CHARS: Record<LeadField, number> = { name: LEAD_NAME_MAX_CHARS, contact: LEAD_CONTACT_MAX_CHARS };

/** Câu báo dưới nút gửi, theo kết quả từ API. */
function resultMessage(result: LeadResult): string {
  switch (result.kind) {
    case "ok":
      return LEAD_TEXT.sent;
    case "invalid":
      return result.message;
    case "rate-limited":
      return LEAD_TEXT.rateLimited;
    case "failed":
      return LEAD_TEXT.failed;
  }
}

/** Sidebar lead form: kiểm ô trống ở trình duyệt, gửi tới ultravel-api (POST /leads), API kiểm lại toàn bộ. */
export function LeadForm() {
  const [errors, setErrors] = useState<Record<LeadField, boolean>>({ name: false, contact: false });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<LeadResult | null>(null);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const data = new FormData(e.currentTarget);
    const input = {
      name: formText(data, "name"),
      contact: formText(data, "contact"),
      // Màn hình thấp ẩn khối chọn điểm đến; phòng khi không có giá trị thì lấy điểm đến đầu tiên.
      destination: formText(data, "dest") || LEAD_DESTINATIONS[0].value,
    };
    const next = { name: !input.name, contact: !input.contact };
    setErrors(next);
    setResult(null);
    if (next.name || next.contact) return;

    setSending(true);
    setResult(await submitLead(input));
    setSending(false);
  };

  // Errors clear as soon as the visitor fixes the field.
  const onInput = (field: LeadField, value: string) => {
    if (value.trim() && errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
  };

  const sent = result?.kind === "ok";

  return (
    <form id="leadForm" className="lead" noValidate onSubmit={(e) => void onSubmit(e)} aria-busy={sending}>
      <div className="relative p-5">
        <div className="lead-top flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="lead-faces" aria-hidden="true">
              <i>H</i>
              <i>M</i>
              <i>L</i>
            </span>
            <span className="caption inline-flex items-center gap-1.5 text-[12px] text-cloud/75">
              <i className="live text-[#FF8A00]" />
              {LEAD_TEXT.live}
            </span>
          </div>
          <span className="lead-free caption">{LEAD_TEXT.free}</span>
        </div>
        <h3 className="hd mt-4 text-[1.5rem] leading-[1.1]">
          Nhận lịch trình <span className="lead-hl">riêng</span> từ&nbsp;Ultravel
        </h3>
        <ul className="lead-ul mt-3 space-y-1.5 text-[13.5px] text-cloud/80">
          {LEAD_TEXT.perks.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="lead-wave my-4" aria-hidden="true" />

        <fieldset className="space-y-3" disabled={sending || sent}>
          {LEAD_FIELDS.map((f) => (
            // Order matters: the floating label sits after the input so `.lf:focus ~ label` can lift it.
            <div key={f.id} className="fl">
              <input
                id={`lf-${f.id}`}
                name={f.id}
                className="lf"
                placeholder=" "
                autoComplete={f.autoComplete}
                maxLength={MAX_CHARS[f.id]}
                required
                aria-invalid={errors[f.id]}
                aria-describedby={`lf-${f.id}-err`}
                onInput={(e) => {
                  onInput(f.id, e.currentTarget.value);
                }}
              />
              <p id={`lf-${f.id}-err`} className={`err ${errors[f.id] ? "" : "hidden"}`}>
                {f.error}
              </p>
              <label htmlFor={`lf-${f.id}`}>{f.label}</label>
            </div>
          ))}
          <fieldset id="lf-dest">
            <legend className="caption mb-2 text-[12px] text-cloud/75">{LEAD_TEXT.destinationLegend}</legend>
            <div className="flex flex-wrap gap-2">
              {LEAD_DESTINATIONS.map((d, i) => (
                <label key={d.value} className="chip">
                  <input type="radio" name="dest" value={d.value} defaultChecked={i === 0} />
                  <span>{d.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </fieldset>

        <button className="lead-cta mt-4" disabled={sending || sent}>
          <span>{sending ? LEAD_TEXT.sending : LEAD_TEXT.submit}</span>
          <span className="arr" aria-hidden="true">
            →
          </span>
        </button>
        <p className="lead-note caption mt-3 text-center text-[12px] text-cloud/75">{LEAD_TEXT.note}</p>
        <p
          id="lf-ok"
          className={`${result ? "" : "hidden"} ${sent ? "lead-ok" : "lead-fail"}`}
          role={sent ? "status" : "alert"}
        >
          {result && resultMessage(result)}
        </p>
      </div>
    </form>
  );
}

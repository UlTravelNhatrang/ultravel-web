"use client";

import { useRef, useState, type InputHTMLAttributes, type SubmitEvent } from "react";
import {
  AUDIT_FORM,
  BUDGETS,
  SERVICE_KEYS,
  SERVICE_LABEL,
  type AuditBudget,
  type AuditField,
  type ServiceKey,
} from "@/content/b2b";
import { formText } from "@/lib/form-data";
import {
  BUSINESS_MAX_CHARS,
  NAME_MAX_CHARS,
  PHONE_MAX_CHARS,
  PHONE_MIN_DIGITS,
  phoneDigits,
  type FormResult,
} from "@/lib/form-result";
import { submitAuditRequest, type AuditRequestInput } from "@/lib/forms-api";

/** Thứ tự kiểm và thứ tự focus khi có lỗi. */
const FIELDS: AuditField[] = ["name", "phone", "business"];
const MAX_CHARS: Record<AuditField, number> = {
  name: NAME_MAX_CHARS,
  phone: PHONE_MAX_CHARS,
  business: BUSINESS_MAX_CHARS,
};
const NO_ERRORS: Record<AuditField, boolean> = { name: false, phone: false, business: false };
/** Không chọn ngân sách thì coi là "Chưa rõ" (ô mặc định). */
const DEFAULT_BUDGET: AuditBudget = "unknown";

const isService = (v: string): v is ServiceKey => SERVICE_KEYS.some((k) => k === v);

function readInput(data: FormData): AuditRequestInput {
  const budget = formText(data, "budget");
  return {
    name: formText(data, "name"),
    phone: formText(data, "phone"),
    business: formText(data, "business"),
    services: data
      .getAll("services")
      .filter((v): v is string => typeof v === "string")
      .filter(isService),
    budget: BUDGETS.find((b) => b.value === budget)?.value ?? DEFAULT_BUDGET,
  };
}

const check = (input: AuditRequestInput): Record<AuditField, boolean> => ({
  name: !input.name,
  phone: phoneDigits(input.phone) < PHONE_MIN_DIGITS,
  business: !input.business,
});

/** Câu báo lỗi dưới nút gửi; thành công thì form được thay bằng khung cảm ơn. */
function failMessage(result: Exclude<FormResult, { kind: "ok" }>): string {
  switch (result.kind) {
    case "invalid":
      return result.message;
    case "rate-limited":
      return AUDIT_FORM.rateLimited;
    case "failed":
      return AUDIT_FORM.failed;
  }
}

/**
 * Free audit request. Quiet, hotel-booking style on deep sea glass: hairline fields with small
 * tracked labels, fine checkboxes and radios, one solid button.
 * Kiểm sơ ở trình duyệt, gửi tới ultravel-api (POST /audit-requests), API kiểm lại toàn bộ.
 */
export function AuditForm() {
  const inputs = useRef<Partial<Record<AuditField, HTMLInputElement | null>>>({});
  const [errors, setErrors] = useState<Record<AuditField, boolean>>(NO_ERRORS);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<FormResult | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const input = readInput(new FormData(e.currentTarget));
    const next = check(input);
    setErrors(next);
    setResult(null);
    const first = FIELDS.find((f) => next[f]);
    if (first) {
      inputs.current[first]?.focus();
      return;
    }

    setSending(true);
    const res = await submitAuditRequest(input);
    setSending(false);
    if (res.kind === "ok") setSentTo(input.name);
    else setResult(res);
  };

  const clear = (f: AuditField) => {
    if (errors[f]) setErrors((prev) => ({ ...prev, [f]: false }));
  };

  if (sentTo) {
    return (
      <div className="hz hz-sent" role="status">
        <p className="hz-label">{AUDIT_FORM.sentLabel}</p>
        <p className="mt-3 text-[1.6rem] font-bold leading-tight tracking-[-0.02em]">{AUDIT_FORM.sentTitle(sentTo)}</p>
        <p className="mt-3 max-w-[44ch] leading-relaxed text-cloud/75">{AUDIT_FORM.sentText}</p>
        <button
          type="button"
          onClick={() => {
            setSentTo(null);
          }}
          className="hz-link mt-8"
        >
          {AUDIT_FORM.again}
        </button>
      </div>
    );
  }

  const field = (f: AuditField, props: InputHTMLAttributes<HTMLInputElement>) => (
    <div className="hz-field">
      <label htmlFor={`hz-${f}`} className="hz-label">
        {AUDIT_FORM.fields[f].label}
      </label>
      <div className="hz-input">
        <input
          ref={(el) => {
            inputs.current[f] = el;
          }}
          id={`hz-${f}`}
          name={f}
          placeholder={AUDIT_FORM.fields[f].placeholder}
          maxLength={MAX_CHARS[f]}
          aria-invalid={errors[f]}
          aria-describedby={errors[f] ? `hz-${f}-err` : undefined}
          onInput={() => {
            clear(f);
          }}
          {...props}
        />
        <span className="hz-line" aria-hidden="true" />
      </div>
      {errors[f] && (
        <p id={`hz-${f}-err`} className="hz-err">
          {AUDIT_FORM.fields[f].error}
        </p>
      )}
    </div>
  );

  return (
    <form
      className="hz"
      noValidate
      onSubmit={(e) => void onSubmit(e)}
      aria-label={AUDIT_FORM.ariaLabel}
      aria-busy={sending}
    >
      {/* min-w-0: fieldset mặc định rộng theo nội dung, làm vỡ lưới trên màn hẹp. */}
      <fieldset className="min-w-0" disabled={sending}>
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {field("name", { autoComplete: "name" })}
          {field("phone", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
          <div className="sm:col-span-2">{field("business", {})}</div>
        </div>

        <fieldset className="mt-10">
          <legend className="hz-label">{AUDIT_FORM.servicesLegend}</legend>
          <div className="hz-opts mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {SERVICE_KEYS.map((k) => (
              <label key={k} className="hz-opt">
                <input type="checkbox" name="services" value={k} />
                <i aria-hidden="true" />
                {SERVICE_LABEL[k]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-9">
          <legend className="hz-label">{AUDIT_FORM.budgetLegend}</legend>
          <div className="hz-opts mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {BUDGETS.map((b) => (
              <label key={b.value} className="hz-opt is-radio">
                <input type="radio" name="budget" value={b.value} defaultChecked={b.value === DEFAULT_BUDGET} />
                <i aria-hidden="true" />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <div className="hz-foot">
        <button type="submit" className="hz-send" disabled={sending}>
          {sending ? AUDIT_FORM.sending : AUDIT_FORM.submit} <span aria-hidden="true">→</span>
        </button>
        <p className="text-[14px] leading-relaxed text-cloud/75">{AUDIT_FORM.note}</p>
      </div>
      {result && result.kind !== "ok" && (
        <p className="hz-err" role="alert">
          {failMessage(result)}
        </p>
      )}
    </form>
  );
}

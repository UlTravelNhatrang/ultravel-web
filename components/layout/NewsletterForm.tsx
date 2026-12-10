"use client";

import { useState, type SubmitEvent } from "react";
import { NEWSLETTER_TEXT } from "@/content/newsletter-form";
import { formText } from "@/lib/form-data";
import { CONTACT_MAX_CHARS } from "@/lib/form-result";
import { submitSubscriber } from "@/lib/forms-api";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

/** Nhận ưu đãi qua email hoặc Zalo: gửi tới ultravel-api (POST /subscribers), API kiểm dạng email/số. */
export function NewsletterForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    const contact = formText(new FormData(e.currentTarget), "contact");
    if (!contact) {
      setState({ kind: "error", message: NEWSLETTER_TEXT.invalid });
      return;
    }

    setState({ kind: "sending" });
    const result = await submitSubscriber(contact);
    switch (result.kind) {
      case "ok":
        setState({ kind: "done" });
        return;
      case "invalid":
        setState({ kind: "error", message: result.message });
        return;
      case "rate-limited":
        setState({ kind: "error", message: NEWSLETTER_TEXT.rateLimited });
        return;
      case "failed":
        setState({ kind: "error", message: NEWSLETTER_TEXT.failed });
    }
  };

  if (state.kind === "done")
    return (
      <p className="ft-news-ok" role="status">
        {NEWSLETTER_TEXT.done}
      </p>
    );

  const sending = state.kind === "sending";
  const error = state.kind === "error" ? state.message : null;

  return (
    <>
      <form className="ft-news" noValidate onSubmit={(e) => void onSubmit(e)} aria-busy={sending}>
        <label htmlFor="ft-contact" className="sr-only">
          {NEWSLETTER_TEXT.label}
        </label>
        <input
          id="ft-contact"
          name="contact"
          placeholder={NEWSLETTER_TEXT.placeholder}
          autoComplete="email"
          maxLength={CONTACT_MAX_CHARS}
          readOnly={sending}
          aria-invalid={error !== null}
          aria-describedby={error ? "ft-news-err" : undefined}
          onInput={() => {
            if (error) setState({ kind: "idle" });
          }}
        />
        <button type="submit" disabled={sending}>
          {sending ? NEWSLETTER_TEXT.sending : NEWSLETTER_TEXT.submit}
        </button>
      </form>
      {error && (
        <p id="ft-news-err" className="ft-news-err" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

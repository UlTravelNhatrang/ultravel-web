"use client";

import { useState, type SubmitEvent } from "react";
import { formText } from "@/lib/form-data";

/** Offers by email or Zalo. Validation only for now: wire to the mailing list / Zalo OA before launch. */
export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const onSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formText(new FormData(e.currentTarget), "contact");
    const ok = /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, "").length >= 9;
    setState(ok ? "done" : "error");
  };

  if (state === "done")
    return (
      <p className="ft-news-ok" role="status">
        Đã đăng ký. Ưu đãi đầu tiên sẽ đến trong tuần này.
      </p>
    );

  return (
    <>
      <form className="ft-news" noValidate onSubmit={onSubmit}>
        <label htmlFor="ft-contact" className="sr-only">
          Email hoặc số Zalo
        </label>
        <input
          id="ft-contact"
          name="contact"
          placeholder="Email hoặc số Zalo"
          autoComplete="email"
          aria-invalid={state === "error"}
          aria-describedby={state === "error" ? "ft-news-err" : undefined}
          onInput={() => {
            if (state === "error") setState("idle");
          }}
        />
        <button type="submit">Đăng ký</button>
      </form>
      {state === "error" && (
        <p id="ft-news-err" className="ft-news-err">
          Nhập email hoặc số Zalo hợp lệ.
        </p>
      )}
    </>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";

type SendState = "idle" | "sending" | "sent" | "error";

/** The contact form the whole site shares. Posts form data to the site's own
 * Worker, which stores the message in D1 and reports back through the
 * status line. */
export default function ContactForm({ strings: t, action }: { strings: UiStrings; action: string }) {
  const [state, setState] = useState<SendState>("idle");
  const [note, setNote] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setNote(t.contactSending);
    const data = new FormData(form);
    try {
      const res = await fetch(action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      let message = "";
      try {
        const body = (await res.json()) as { message?: unknown };
        if (typeof body.message === "string") message = body.message;
      } catch {
        /* non-JSON error body */
      }
      if (res.ok) {
        setNote(message || t.contactSent);
        setState("sent");
        form.reset();
      } else {
        setNote(message || t.contactFailed);
        setState("error");
      }
    } catch {
      setNote(t.contactFailed);
      setState("error");
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">{t.contactEmailLabel}</span>
        <input className="input" type="email" name="email" required autoComplete="email" />
      </label>
      <label className="field">
        <span className="field-label">{t.contactMessageLabel}</span>
        <textarea className="input input-area" name="message" rows={7} required />
      </label>
      <div className="form-foot">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
          {t.contactSubmit}
        </button>
        <p className="form-status" data-shipsite-status role="status" aria-live="polite">
          {state === "sent" ? t.contactSent : note}
        </p>
      </div>
    </form>
  );
}

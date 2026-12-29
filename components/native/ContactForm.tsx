"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

// The site's contact form: posts to the Worker, which stores the message in
// D1 and answers { ok, stored }. Client-side validation speaks before the
// network does; the status line reports the outcome either way.
export default function ContactForm({ strings }: { strings: UiStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimEmail = email.trim();
    const trimMessage = message.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimEmail)) {
      setOk(false);
      setStatus(strings.contact.invalidEmail);
      return;
    }
    if (trimMessage.length < 10) {
      setOk(false);
      setStatus(strings.contact.tooShort);
      return;
    }
    setBusy(true);
    setOk(null);
    setStatus(strings.contact.sending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: trimEmail, message: trimMessage, path: "/contact/" }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (!res.ok || !data?.ok) throw new Error(String(res.status));
      setOk(true);
      setStatus(strings.contact.sent);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setOk(false);
      setStatus(strings.contact.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ss-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="ss-field">
        <label htmlFor="cf-name">{strings.contact.nameLabel}</label>
        <input
          id="cf-name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="ss-field">
        <label htmlFor="cf-email">{strings.contact.emailLabel}</label>
        <input
          id="cf-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="ss-field">
        <label htmlFor="cf-message">{strings.contact.messageLabel}</label>
        <textarea
          id="cf-message"
          name="message"
          rows={7}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button className="ss-primary" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? strings.contact.sending : strings.contact.send}
      </button>
      <p
        className="ss-status"
        data-shipsite-status
        role="status"
        aria-live="polite"
        data-ok={ok === null ? undefined : ok ? "true" : "false"}
      >
        {status}
      </p>
    </form>
  );
}

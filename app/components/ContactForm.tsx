'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CONTACT_LIMITS,
  contactDraftUrl,
  parseContactMessage,
  type ContactDelivery,
} from '../contact';
import styles from './ContactForm.module.css';

type Notice =
  | { type: 'sent' }
  | { type: 'draft'; href: string }
  | { type: 'error'; message: string; href?: string };

export default function ContactForm({ heading: Heading }: { heading: 'h2' | 'h3' }) {
  const [delivery, setDelivery] = useState<ContactDelivery | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const inFlight = useRef(false);
  const attempt = useRef<{ message: string; id: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setDelivery('draft');
      controller.abort();
    }, 5000);
    fetch('/api/contact', {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not check delivery');
        const result = await response.json();
        if (!controller.signal.aborted) {
          setDelivery(result.delivery === 'direct' ? 'direct' : 'draft');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setDelivery('draft');
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !delivery) return;

    const form = event.currentTarget;
    const details = parseContactMessage(Object.fromEntries(new FormData(form)));
    if (!details) {
      setNotice({ type: 'error', message: 'Enter your name, a valid email address, and a message.' });
      return;
    }

    const href = contactDraftUrl(details);
    if (delivery === 'draft') {
      setNotice({ type: 'draft', href });
      return;
    }

    const message = JSON.stringify(details);
    inFlight.current = true;
    setSending(true);
    setNotice(null);

    try {
      if (attempt.current?.message !== message) {
        attempt.current = { message, id: crypto.randomUUID() };
      }

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.id },
        body: message,
        signal: AbortSignal.timeout(12_000),
      });
      const result = await response.json();
      if (!response.ok || result.sent !== true) throw new Error('Delivery unconfirmed');

      attempt.current = null;
      form.reset();
      setNotice({ type: 'sent' });
    } catch {
      setNotice({ type: 'error', message: 'We couldn’t confirm delivery. You can retry or open an email draft.', href });
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <form
      id="lets-talk"
      method="post"
      className={styles.form}
      aria-labelledby="lets-talk-heading"
      onSubmit={submit}
      onChange={() => setNotice(null)}
    >
      <div className={styles.heading}>
        <Heading id="lets-talk-heading">Let’s Talk</Heading>
        <p>Tell us what you’d like to work on.</p>
      </div>

      <fieldset className={styles.fields} disabled={sending}>
        <label className={styles.field}>
          <span>Name</span>
          <input name="name" autoComplete="name" maxLength={CONTACT_LIMITS.name} required />
        </label>
        <label className={styles.field}>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" maxLength={CONTACT_LIMITS.email} required />
        </label>
        <label className={`${styles.field} ${styles.message}`}>
          <span>Message</span>
          <textarea name="message" rows={5} maxLength={CONTACT_LIMITS.message} required />
        </label>
      </fieldset>

      <div className={styles.actions}>
        <button className="button" type="submit" disabled={sending || delivery === null}>
          {sending ? 'Sending…' : delivery === 'draft' ? 'Prepare email draft' : 'Send message'}
          <span className="arrow-icon" aria-hidden="true" />
        </button>
        {delivery === 'draft' && !notice && (
          <p className={styles.hint}>Send your draft from your email app.</p>
        )}
      </div>

      {notice?.type === 'sent' && <p className={styles.notice} role="status">Your message was sent. Thanks for getting in touch.</p>}
      {notice?.type === 'draft' && (
        <div className={styles.notice} role="status">
          <p>Your draft is ready. Open it in your email app to send it.</p>
          <a href={notice.href}>Open email draft</a>
        </div>
      )}
      {notice?.type === 'error' && (
        <div className={`${styles.notice} ${styles.error}`} role="alert">
          <p>{notice.message}</p>
          {notice.href && <a href={notice.href}>Open email draft</a>}
        </div>
      )}
    </form>
  );
}

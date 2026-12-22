'use client';
import { useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);
  const attempt = useRef<{body:string;id:string} | null>(null);
  const busy = useRef(false);

  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = JSON.stringify({
      name: String(fields.get('name') || '').trim(),
      description: String(fields.get('description') || '').trim(),
      website: String(fields.get('website') || ''),
    });
    if (attempt.current?.body !== body) attempt.current = {body, id:crypto.randomUUID()};
    busy.current = true;
    setSending(true);
    setStatus('');
    setFailed(false);
    try {
      const response = await fetch('/api/contact', {
        method:'POST',
        headers:{'Content-Type':'application/json','Idempotency-Key':attempt.current.id},
        body,
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Your message could not be sent. Please try again.');
      }
      setStatus('Your message has been sent to the boutique.');
      form.reset();
      attempt.current = null;
    } catch (error) {
      setFailed(true);
      setStatus(error instanceof Error ? error.message : 'Your message could not be sent. Please try again.');
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  return <form className="boutique-contact-form" onSubmit={send} aria-busy={sending}>
    <label htmlFor="contact-name">Your name</label>
    <input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={sending} />
    <label htmlFor="contact-description">Description</label>
    <textarea id="contact-description" name="description" required minLength={10} maxLength={5000} rows={6} disabled={sending} placeholder="Tell us what you need…" aria-describedby="contact-help" />
    <p id="contact-help">Include your email or phone number in your message if you’d like a reply.</p>
    <div className="contact-honeypot" aria-hidden="true">
      <label htmlFor="contact-website">Website</label>
      <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    <button className="button cobalt" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <ArrowUpRight size={16} aria-hidden /></button>
    <p className={failed ? 'contact-feedback error' : 'contact-feedback'} role={failed ? 'alert' : 'status'}>{status}</p>
  </form>;
}

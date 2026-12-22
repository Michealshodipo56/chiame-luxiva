'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

const draftKey = 'chiame-contact-draft';
export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [requestId, setRequestId] = useState('');
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const result = new URLSearchParams(location.search).get('message');
    let id = crypto.randomUUID();
    try {
      if (result === 'sent') {
        sessionStorage.removeItem(draftKey);
      } else {
        const draft = JSON.parse(sessionStorage.getItem(draftKey) || 'null');
        if (draft && typeof draft.name === 'string' && typeof draft.description === 'string') {
          setName(draft.name);
          setDescription(draft.description);
          if (typeof draft.requestId === 'string') id = draft.requestId;
        }
      }
    } catch {}
    setRequestId(id);
    if (result === 'sent') setStatus('Your message has been sent to the boutique.');
    if (result === 'error') {
      setFailed(true);
      setStatus('Your message could not be sent. Please try again or call the boutique.');
    }
    if (result === 'limited') {
      setFailed(true);
      setStatus('Please wait a few minutes before sending another message.');
    }
  }, []);

  function send(event:FormEvent<HTMLFormElement>) {
    if (sending) { event.preventDefault(); return; }
    const fields = new FormData(event.currentTarget);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({
        name:String(fields.get('name') || ''),
        description:String(fields.get('description') || ''),
        requestId:String(fields.get('requestId') || ''),
      }));
    } catch {}
    setSending(true);
  }

  return <form className="boutique-contact-form" action="/api/contact" method="post" onSubmit={send} aria-busy={sending}>
    <input type="hidden" name="requestId" value={requestId} />
    <label htmlFor="contact-name">Your name</label>
    <input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={event => {setName(event.target.value);setRequestId(crypto.randomUUID());}} />
    <label htmlFor="contact-description">Description</label>
    <textarea id="contact-description" name="description" required minLength={10} maxLength={5000} rows={6} value={description} onChange={event => {setDescription(event.target.value);setRequestId(crypto.randomUUID());}} placeholder="Tell us what you need…" aria-describedby="contact-help" />
    <p id="contact-help">Include your email or phone number in your message if you’d like a reply.</p>
    <div className="contact-honeypot" aria-hidden="true">
      <label htmlFor="contact-website">Website</label>
      <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    <button className="button cobalt" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <ArrowUpRight size={16} aria-hidden /></button>
    <p className={failed ? 'contact-feedback error' : 'contact-feedback'} role={failed ? 'alert' : 'status'}>{status}</p>
  </form>;
}

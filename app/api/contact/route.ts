import { createHash, randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { email } from '@/lib/catalog';

export const runtime = 'nodejs';
const attempts = new Map<string,{count:number;until:number}>();
const windowMs = 15 * 60 * 1000;

export async function POST(request:NextRequest) {
  const contentType = request.headers.get('content-type') || '';
  const nativeForm = contentType.startsWith('application/x-www-form-urlencoded');
  function respond(data:{error?:string;ok?:boolean}, options:{status:number;headers?:Record<string,string>} = {status:200}) {
    if (!nativeForm) return NextResponse.json(data, options);
    const destination = new URL('/contact', request.url);
    destination.host = request.headers.get('host') || destination.host;
    destination.protocol = request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : destination.protocol;
    destination.searchParams.set('message', options.status < 400 ? 'sent' : options.status === 429 ? 'limited' : 'error');
    return NextResponse.redirect(destination, 303);
  }
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host || (origin !== 'https://' + host && origin !== 'http://' + host)) {
    return respond({error:'Please send your message through the contact page.'},{status:403});
  }
  if (!nativeForm && !contentType.startsWith('application/json')) {
    return respond({error:'Invalid message format.'},{status:415});
  }
  const raw = await request.text();
  if (raw.length > (nativeForm ? 100000 : 16000)) return respond({error:'Your message is too long.'},{status:413});
  let input;
  try { input = nativeForm ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw); } catch {
    return respond({error:'Invalid message format.'},{status:400});
  }
  if (!input || typeof input !== 'object' || typeof input.name !== 'string' || typeof input.description !== 'string') {
    return respond({error:'Enter your name and a description.'},{status:400});
  }
  if (input.website) return respond({ok:true});
  const name = input.name.trim();
  const description = input.description.trim();
  const id = request.headers.get('idempotency-key') || (nativeForm ? input.requestId || randomUUID() : '');
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name) || description.length < 10 || description.length > 5000 || !/^[a-f0-9-]{36}$/i.test(id)) {
    return respond({error:'Use a name of 2–100 characters and a description of 10–5,000 characters.'},{status:400});
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return respond({error:'Messaging is temporarily unavailable. Please contact the boutique by phone.'},{status:503});

  // Per-instance burst protection complements the honeypot and same-origin check.
  const now = Date.now();
  for (const [ip, record] of attempts) if (record.until < now) attempts.delete(ip);
  const ip = createHash('sha256').update(request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown').digest('hex');
  const record = attempts.get(ip) || {count:0,until:now+windowMs};
  if (record.count >= 5) return respond({error:'Please wait a few minutes before sending another message.'},{status:429,headers:{'Retry-After':String(Math.ceil((record.until-now)/1000))}});
  attempts.set(ip,{...record,count:record.count+1});
  const digest = createHash('sha256').update(JSON.stringify({name,description})).digest('hex');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method:'POST',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'contact/'+id+'/'+digest},
      body:JSON.stringify({
        from:process.env.RESEND_FROM_EMAIL || 'CHIAMÉ LUXIVA <onboarding@resend.dev>',
        to:[email.toLowerCase()],
        subject:'Website inquiry from '+name,
        text:'New CHIAMÉ LUXIVA website inquiry\n\nName: '+name+'\n\nDescription:\n'+description,
      }),
      signal:AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      const reason = typeof result.message === 'string' ? result.message.replace(/re_[A-Za-z0-9_-]+/g, '[redacted]').slice(0, 600) : 'No provider message';
      console.error('Contact email rejected', response.status, result.name || 'provider_error', reason);
      return respond({error:'Your message could not be sent. Please try again or call the boutique.'},{status:502});
    }
    return respond({ok:true});
  } catch {
    return respond({error:'Sending was interrupted. Please try again.'},{status:502});
  }
}

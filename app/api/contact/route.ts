import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { email } from '@/lib/catalog';

export const runtime = 'nodejs';
const attempts = new Map<string,{count:number;until:number}>();
const windowMs = 15 * 60 * 1000;

export async function POST(request:NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host || (origin !== 'https://' + host && origin !== 'http://' + host)) {
    return NextResponse.json({error:'Please send your message through the contact page.'},{status:403});
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({error:'Invalid message format.'},{status:415});
  }
  const raw = await request.text();
  if (raw.length > 16000) return NextResponse.json({error:'Your message is too long.'},{status:413});
  let input;
  try { input = JSON.parse(raw); } catch {
    return NextResponse.json({error:'Invalid message format.'},{status:400});
  }
  if (!input || typeof input !== 'object' || typeof input.name !== 'string' || typeof input.description !== 'string') {
    return NextResponse.json({error:'Enter your name and a description.'},{status:400});
  }
  if (input.website) return NextResponse.json({ok:true});
  const name = input.name.trim();
  const description = input.description.trim();
  const id = request.headers.get('idempotency-key') || '';
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name) || description.length < 10 || description.length > 5000 || !/^[a-f0-9-]{36}$/i.test(id)) {
    return NextResponse.json({error:'Use a name of 2–100 characters and a description of 10–5,000 characters.'},{status:400});
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({error:'Messaging is temporarily unavailable. Please contact the boutique by phone.'},{status:503});

  // Per-instance burst protection complements the honeypot and same-origin check.
  const now = Date.now();
  for (const [ip, record] of attempts) if (record.until < now) attempts.delete(ip);
  const ip = createHash('sha256').update(request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown').digest('hex');
  const record = attempts.get(ip) || {count:0,until:now+windowMs};
  if (record.count >= 5) return NextResponse.json({error:'Please wait a few minutes before sending another message.'},{status:429,headers:{'Retry-After':String(Math.ceil((record.until-now)/1000))}});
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
      return NextResponse.json({error:'Your message could not be sent. Please try again or call the boutique.'},{status:502});
    }
    return NextResponse.json({ok:true});
  } catch {
    return NextResponse.json({error:'Sending was interrupted. Please try again.'},{status:502});
  }
}

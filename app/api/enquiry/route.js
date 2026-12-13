import { db, M } from '@/lib/db';
export async function POST(req) {
  const b = await req.json();
  if (b.website) return Response.json({ ok: true }); // honeypot
  const s = k => String(b[k] || '').slice(0, 1000).trim();
  if (!s('name') || !/^[6-9]\d{9}$/.test(s('mobile'))) return Response.json({ error: 'Enter your name and a 10-digit mobile number' }, { status: 400 });
  const d = Object.fromEntries(['name','mobile','email','property','budget','location','visitDate','message','source'].map(k => [k, s(k)]));
  try {
    await db();
    await M.leads.create({ ...d, status: 'New' });
  } catch (error) {
    console.error('Enquiry save failed', error.name);
    return Response.json({ error: 'We could not save your enquiry. Please try again or call us.' }, { status: 503 });
  }
  return Response.json({ ok: true });
}

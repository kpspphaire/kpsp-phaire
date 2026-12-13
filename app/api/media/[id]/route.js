import { db, Media } from '@/lib/db';
export async function GET(_, { params }) {
  await db();
  const m = await Media.findById((await params).id).catch(() => null);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(m.data), { headers: { 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}

import { db, M } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function sitemap() {
  await db();
  const base = process.env.SITE_URL;
  const p = await M.properties.find({ status: 'Published' }).select('slug').lean();
  return ['', '/about', '/properties', '/contact', ...p.map(x => `/properties/${x.slug}`)].map(u => ({ url: base + u }));
}

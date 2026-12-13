import { db, Media } from '@/lib/db';
import { isAdmin, deny } from '@/lib/auth';
export async function POST(req) {
  if (!(await isAdmin())) return deny();
  const file = (await req.formData()).get('file');
  if (!file || !/^(image\/(webp|jpeg|png)|application\/pdf)$/.test(file.type) || file.size > 5e6)
    return Response.json({ error: 'Use an image or PDF under 5 MB' }, { status: 400 });
  await db();
  const m = await Media.create({ data: Buffer.from(await file.arrayBuffer()), mime: file.type });
  return Response.json({ url: `/api/media/${m._id}` });
}

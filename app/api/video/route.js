import { db, VideoPart } from '@/lib/db';
import { isAdmin, deny } from '@/lib/auth';
import { PART, LIMIT } from '@/lib/video';
import { randomUUID } from 'node:crypto';

const fail = (error, status = 400) => Response.json({ error }, { status });
const key = (id, i) => id + ':' + i;

export async function POST(req) {
  if (!(await isAdmin())) return deny();
  const q = new URL(req.url).searchParams;
  const index = Number(q.get('index')), size = Number(q.get('size'));
  const mime = req.headers.get('content-type');
  if (!['video/mp4', 'video/webm'].includes(mime) || !Number.isSafeInteger(size) ||
      size < 12 || size > LIMIT || !Number.isInteger(index) || index < 0 || index * PART >= size)
    return fail('Choose an MP4 or WebM video up to 60 MB.');
  const length = Math.min(PART, size - index * PART);
  if (Number(req.headers.get('content-length')) > PART) return fail('Part too large.');
  const data = Buffer.from(await req.arrayBuffer());
  if (data.length !== length) return fail('Incomplete upload. Please retry.');
  const id = index ? q.get('id') : randomUUID();
  if (!index && (mime === 'video/mp4' ? data.toString('ascii', 4, 8) !== 'ftyp' : data.readUInt32BE() !== 0x1a45dfa3))
    return fail('Invalid video format.');
  await db();
  if (index && !await VideoPart.exists({ _id: key(id, index - 1), size, mime, expires: { $gt: new Date() } }))
    return fail('Upload expired. Please retry.');
  await VideoPart.create({ _id: key(id, index), group: id, data, size, mime, expires: new Date(Date.now() + 86400000) });
  if (index * PART + length < size) return Response.json({ id });
  const result = await VideoPart.updateMany({ group: id }, { $unset: { expires: 1 } });
  if (result.matchedCount !== index + 1) return fail('Incomplete video.');
  return Response.json({ id, url: '/api/video?id=' + id });
}

export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return fail('Not found', 404);
  await db();
  const first = await VideoPart.findById(key(id, 0)).select('size mime expires').lean();
  if (!first || first.expires) return fail('Not found', 404);
  const { size, mime } = first;
  const range = req.headers.get('range');
  const headers = { 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=86400' };
  let start = 0, end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    }
    if (!match || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  }
  headers['Content-Length'] = String(end - start + 1);
  const stream = new ReadableStream({
    async pull(controller) {
      const index = Math.floor(start / PART);
      const part = await VideoPart.findById(key(id, index)).select('data');
      if (!part) throw new Error('Missing video part');
      const chunk = part.data.subarray(start % PART, end + 1 - index * PART);
      start += chunk.length;
      controller.enqueue(new Uint8Array(chunk));
      if (start > end) controller.close();
    }
  });
  return new Response(stream, { status: range ? 206 : 200, headers });
}

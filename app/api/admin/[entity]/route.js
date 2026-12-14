import { defaults, fieldError } from '@/lib/siteContent';
import { revalidatePath } from 'next/cache';
import { db, M } from '@/lib/db';
import { isAdmin, deny } from '@/lib/auth';
async function model(params) {
  const { entity } = await params;
  if (!Object.hasOwn(M, entity)) return null;
  await db();
  return M[entity];
}
export async function GET(_, { params }) {
  if (!(await isAdmin())) return deny();
  const m = await model(params);
  if (!m) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(await m.find().sort('-createdAt').lean());
}
export async function POST(req, context) {
  try {
    return await saveRecord(req, context);
  } catch (e) {
    const fail = (error, status) => Response.json({ error }, { status });
    if (e.code === 11000) return fail('A record with these details already exists.', 409);
    if (e.name === 'CastError' || e.name === 'ValidationError') {
      const field = e.path || Object.keys(e.errors || {})[0] || 'form fields';
      return fail('Check ' + field + ' and save again.', 400);
    }
    if (e instanceof SyntaxError) return fail('Invalid form data. Please retry.', 400);
    console.error('Admin save failed', e.name, e.code);
    return fail('Could not save to the database. Please retry.', 500);
  }
}

async function saveRecord(req, { params }) {
  if (!(await isAdmin())) return deny();
  const m = await model(params);
  if (!m) return Response.json({ error: 'Not found' }, { status: 404 });
  const { _id, createdAt, updatedAt, __v, ...d } = await req.json();
  if (m === M.content) {
    const changes = {};
    for (const [key, value] of Object.entries(d)) {
      if (!Object.hasOwn(defaults, key)) continue;
      const text = key === 'heroImage' && Array.isArray(value) ? value[0] : value;
      const error = fieldError(key, text);
      if (error) return Response.json({ error: key + ' — ' + error }, { status: 400 });
      changes[key] = key === 'heroImage' ? [text.trim()] : text.trim();
    }
    if (!Object.keys(changes).length) return Response.json({ error: 'No changes' }, { status: 400 });
    const saved = await m.findOneAndUpdate({}, { $set: changes }, {
      new: true, upsert: true, sort: { createdAt: -1 },
    });
    revalidatePath('/', 'layout');
    return Response.json(saved);
  }
  if (m === M.properties) {
    if (!d.title) return Response.json({ error: 'Title is required' }, { status: 400 });
    d.propertyId ||= 'KPSP-' + Date.now().toString(36).toUpperCase();
    d.slug = (d.slug || `${d.title} ${d.propertyId}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    d.status ||= 'Draft';
    if (await m.exists({ _id: { $ne: _id }, $or: [{ slug: d.slug }, { propertyId: d.propertyId }] }))
      return Response.json({ error: 'Property ID or slug already used' }, { status: 400 });
  }
  if (d.price === '') d.price = null;
  const saved = _id ? await m.findByIdAndUpdate(_id, d, { new: true }) : await m.create(d);
  if (!saved) return Response.json({ error: 'Record no longer exists. Refresh the list.' }, { status: 404 });
  return Response.json(saved);
}
export async function DELETE(req, { params }) {
  if (!(await isAdmin())) return deny();
  const m = await model(params);
  if (!m) return Response.json({ error: 'Not found' }, { status: 404 });
  await m.findByIdAndDelete(new URL(req.url).searchParams.get('id'));
  return Response.json({ ok: true });
}

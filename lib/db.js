import { resolveContent } from './siteContent';
import { cache } from 'react';
import mongoose from 'mongoose';
import { F } from './fields';
let p;
export const db = () => (p ||= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).catch(e => { p = null; throw e; }));
const T = { number: Number, list: [String] };
const model = (n, def) => mongoose.models[n] || mongoose.model(n, new mongoose.Schema(def, { timestamps: true }));
// Hot reload can retain the older single-video String schema.
const videoPath = mongoose.models.properties?.schema.path('tourVideo');
if (videoPath && videoPath.instance !== 'Array') mongoose.deleteModel('properties');
export const M = Object.fromEntries(Object.entries(F).map(([k, fs]) => [k, model(k, Object.fromEntries(fs.map(([n, t]) => [n, T[t] || String])))]));
// Next.js development reloads can reuse a model compiled before a field was added.
for (const entity of ['content', 'leads', 'properties']) {
  for (const [name, type] of F[entity]) {
    if (!M[entity].schema.path(name)) M[entity].schema.add({ [name]: T[type] || String });
  }
}
export const Admin = model('admin', { email: String, hash: String });
export const VideoPart = model('videoPart', {
  _id: String, group: { type: String, index: true }, data: Buffer,
  mime: String, size: Number, expires: { type: Date, expires: 0 }
});
export const Media = model('media', { data: Buffer, mime: String });
export const getContent = cache(async function getContent() {
  try {
    await db();
    return resolveContent(await M.content.findOne().sort('-createdAt').lean());
  } catch (e) {
    console.error('MongoDB not connected:', e.message);
    return resolveContent();
  }
});

import { resolveContent } from './siteContent';
import { cache } from 'react';
import mongoose from 'mongoose';
import { F } from './fields';
let p;
export const db = () => (p ||= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).catch(e => { p = null; throw e; }));
const T = { number: Number, list: [String] };
const model = (n, def) => mongoose.models[n] || mongoose.model(n, new mongoose.Schema(def, { timestamps: true }));
export const M = Object.fromEntries(Object.entries(F).map(([k, fs]) => [k, model(k, Object.fromEntries(fs.map(([n, t]) => [n, T[t] || String])))]));
// Next.js development reloads can reuse a model compiled before a field was added.
for (const entity of ['content', 'leads']) {
  for (const [name, type] of F[entity]) {
    if (!M[entity].schema.path(name)) M[entity].schema.add({ [name]: T[type] || String });
  }
}
export const Admin = model('admin', { email: String, hash: String });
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

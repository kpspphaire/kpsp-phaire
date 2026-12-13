import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db, Admin } from '@/lib/db';

const key = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET missing');
  return new TextEncoder().encode(process.env.JWT_SECRET);
};
const opts = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' };
export async function login(admin) {
  const t = await new SignJWT({ r: 'admin', version: admin.__v ?? 0 })
    .setSubject(String(admin._id)).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('8h').sign(key());
  (await cookies()).set('kpsp', t, { ...opts, maxAge: 28800 });
}
export const logout = async () => (await cookies()).delete('kpsp');

export async function currentAdmin() {
  const token = (await cookies()).get('kpsp')?.value;
  if (!token) return null;
  let payload;
  try {
    ({ payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] }));
  } catch { return null; }
  if (payload.r !== 'admin') return null;
  await db();
  // Older single-admin cookies are valid only until the first credentials change.
  const admin = await Admin.findOne(payload.sub ? { _id: payload.sub } : {}).select('email __v').lean();
  return admin && (admin.__v ?? 0) === (payload.version ?? 0) ? admin : null;
}

export const isAdmin = async () => Boolean(await currentAdmin());
export const deny = () => Response.json({ error: 'Please log in' }, { status: 401 });

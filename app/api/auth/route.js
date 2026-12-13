import bcrypt from 'bcryptjs';
import { db, Admin } from '@/lib/db';
import { login, logout, currentAdmin, deny } from '@/lib/auth';

let fails = 0, until = 0;
const error = (message, status = 400) => Response.json({ error: message }, { status });
const limited = () => error('Too many attempts. Try again in 10 minutes.', 429);
function wrongPassword(message) {
  if (++fails >= 5) { until = Date.now() + 600000; fails = 0; }
  return error(message, 401);
}
export async function POST(req) {
  if (Date.now() < until) return limited();
  const { email, password } = await req.json();
  await db();
  let a = await Admin.findOne();
  if (!a) a = await Admin.create({ email: process.env.ADMIN_EMAIL, hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
  if (typeof email !== 'string' || email.trim().toLowerCase() !== a.email.trim().toLowerCase() ||
      typeof password !== 'string' || !(await bcrypt.compare(password, a.hash))) {
    return wrongPassword('Wrong email or password');
  }
  fails = 0;
  await login(a);
  return Response.json({ ok: true });
}

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return deny();
  return Response.json({ email: admin.email }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req) {
  const admin = await currentAdmin();
  if (!admin) return deny();
  if (Date.now() < until) return limited();
  const { email, currentPassword, password = '', confirmPassword = '' } = await req.json();
  if (typeof currentPassword !== 'string' || !currentPassword) return error('Enter your current password.');
  const account = await Admin.findById(admin._id).select('hash').lean();
  if (!account || !(await bcrypt.compare(currentPassword, account.hash))) {
    return wrongPassword('Current password is incorrect.');
  }
  fails = 0;
  if (typeof email !== 'string' || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return error('Enter a valid login email.');
  }
  if (typeof password !== 'string' || password !== confirmPassword) return error('New passwords do not match.');
  const changes = {};
  if (email.trim() !== admin.email) changes.email = email.trim();
  if (password) {
    if (password.length < 8 || !password.trim() || Buffer.byteLength(password) > 72) {
      return error('Use at least 8 characters and no more than 72 bytes.');
    }
    if (await bcrypt.compare(password, account.hash)) return error('Choose a different new password.');
    changes.hash = await bcrypt.hash(password, 12);
  }
  if (!Object.keys(changes).length) return error('Change your email or enter a new password.');
  const updated = await Admin.findOneAndUpdate(
    { _id: admin._id, __v: admin.__v ?? 0 },
    { $set: changes, $inc: { __v: 1 } },
    { new: true }
  );
  if (!updated) return error('Account changed. Please sign in again.', 409);
  await login(updated);
  return Response.json({ ok: true, email: updated.email });
}

export async function DELETE() { await logout(); return Response.json({ ok: true }); }

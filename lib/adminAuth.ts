import { getSession } from '@/lib/auth';
import { dbConnect } from '@/lib/mongoose';
import User from '@/models/User';

type AdminAccess =
  | { ok: true; userId: string }
  | { ok: false; status: 401 | 403; error: string };

export async function requireAdmin(): Promise<AdminAccess> {
  const session = await getSession();

  if (!session?.user?.email) {
    return {
      ok: false,
      status: 401,
      error: 'Du måste vara inloggad',
    };
  }

  await dbConnect();

  const user = await User.findOne({
    email: session.user.email.trim().toLowerCase(),
  })
    .select('_id role')
    .lean();

  if (user?.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      error: 'Du har inte behörighet',
    };
  }

  return { ok: true, userId: String(user._id) };
}

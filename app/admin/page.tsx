import { requireAdmin } from '@/lib/adminAuth';
import { dbConnect } from '@/lib/mongoose';
import Booking from '@/models/Booking';
import User from '@/models/User';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const access = await requireAdmin();

  if (!access.ok) {
    redirect(access.status === 401 ? '/login' : '/');
  }

  await dbConnect();

  const [bookings, users] = await Promise.all([
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('firstName lastName email scheduledAt mode status')
      .lean(),
    User.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('firstName lastName email role createdAt')
      .lean(),
  ]);

  return (
    <main className='min-h-screen p-6'>
      <h1 className='font-bold var(--font-quicksand-sans-serif)'>Admin</h1>

      <section className='mt-8'>
        <h2 className='font-semibold var(--font-quicksand-sans-serif)'>
          Bokningar
        </h2>
        <ul className='mt-3 space-y-2'>
          {bookings.map((booking) => (
            <li key={String(booking._id)}>
              {booking.firstName} {booking.lastName} — {booking.email} —{' '}
              {booking.status}
            </li>
          ))}
        </ul>
      </section>

      <section className='mt-8'>
        <h2 className='font-semibold var(--font-quicksand-sans-serif)'>
          Användare
        </h2>
        <ul className='mt-3 space-y-2'>
          {users.map((user) => (
            <li key={String(user._id)}>
              {user.firstName} {user.lastName} — {user.email} — {user.role}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

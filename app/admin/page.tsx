import BookingActions from '@/components/admin/BookingActions';
import UserActions from '@/components/admin/UserActions';
import { requireAdmin } from '@/lib/adminAuth';
import { dbConnect } from '@/lib/mongoose';
import Booking from '@/models/Booking';
import User from '@/models/User';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const access = await requireAdmin();

  if (!access.ok) {
    if (access.status === 401) {
      redirect('/login');
    }

    return (
      <main className='min-h-screen p-6 text-inter-sans-serif'>
        <section className='mx-auto max-w-2xl'>
          <h1 className='text-quicksand-sans-serif text-2xl font-semibold sm:text-3xl'>
            Åtkomst nekad
          </h1>
          <p className='mt-2 text-gray-600'>
            Du är inloggad, men ditt konto har inte behörighet att visa
            adminsidan.
          </p>
          <div className='mt-4'>
            <Link
              href='/'
              className='login-button font-medium px-4 py-2'>
              Till startsidan
            </Link>
          </div>
        </section>
      </main>
    );
  }

  await dbConnect();

  const [bookings, users] = await Promise.all([
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('firstName lastName email phone scheduledAt mode status')
      .lean(),
    User.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('firstName lastName email phone role createdAt')
      .lean(),
  ]);

  return (
    <main className='min-h-screen p-6'>
      <h1 className='font-bold'>Admin</h1>

      <section className='mt-8'>
        <h2 className='text-2xl font-semibold'>Bokningar</h2>
        <ul className='mt-3 space-y-4'>
          {bookings.map((booking) => (
            <li
              key={String(booking._id)}
              className='rounded-md border border-[#2e7d32] p-4'>
              <p>
                {booking.firstName} {booking.lastName} — {booking.email}
              </p>
              <p className='mt-1 text-sm text-gray-700'>
                {new Intl.DateTimeFormat('sv-SE', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(booking.scheduledAt))}{' '}
                · {booking.status}
              </p>
              <BookingActions
                id={String(booking._id)}
                firstName={booking.firstName}
                lastName={booking.lastName}
                email={booking.email ?? ''}
                phone={booking.phone ?? ''}
                scheduledAt={new Date(booking.scheduledAt).toISOString()}
                mode={booking.mode}
                status={booking.status}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className='mt-8'>
        <h2 className='text-2xl font-semibold'>Användare</h2>
        <ul className='mt-3 space-y-4'>
          {users.map((user) => (
            <li
              key={String(user._id)}
              className='rounded-md border border-[#2e7d32] p-4'>
              <p>
                {user.firstName} {user.lastName} — {user.email} — {user.role}
              </p>
              <UserActions
                id={String(user._id)}
                firstName={user.firstName ?? ''}
                lastName={user.lastName ?? ''}
                phone={user.phone ?? ''}
                role={user.role}
                isCurrentAdmin={String(user._id) === access.userId}
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

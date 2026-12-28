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

  
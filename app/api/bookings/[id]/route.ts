import { dbConnect } from '@/lib/mongoose';
import { getSession } from '@/lib/auth';
import Booking from '@/models/Booking';
import User from '@/models/User';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const email = session?.user?.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: 'Du måste vara inloggad' },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Ogiltigt ID' }, { status: 400 });
    }

    await dbConnect();

    const [user, booking] = await Promise.all([
      User.findOne({ email }).select('_id role').lean(),
      Booking.findById(id).lean(),
    ]);

    if (!user || !booking) {
      return NextResponse.json(
        { error: 'Bokning hittades inte' },
        { status: 404 }
      );
    }

    const ownsBooking =
      booking.user?.toString() === user._id.toString() ||
      booking.email?.trim().toLowerCase() === email;

    if (user.role !== 'admin' && !ownsBooking) {
      return NextResponse.json(
        { error: 'Du har inte behörighet att ta bort denna bokning' },
        { status: 403 },
      );
    }

    await Booking.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Serverfel' }, { status: 500 });
  }
}

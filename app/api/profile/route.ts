import { getSession } from '@/lib/auth';
import { dbConnect } from '@/lib/mongoose';
import profileUpdateSchema from '@/lib/schemas/profileUpdateSchema';
import User from '@/models/User';
import { NextResponse } from 'next/server';

export async function PATCH(req: Request) {
  const session = await getSession();

  if (!session?.user?.email) {
    return NextResponse.json(
      { error: 'Du måste vara inloggad' },
      { status: 401 },
    );
  }

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ogiltig JSON' }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? 'Ogiltiga profiluppgifter';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const update: Record<string, string | boolean | Date> = {};
  const data = parsed.data;

  if (data.firstName !== undefined) update.firstName = data.firstName;
  if (data.lastName !== undefined) update.lastName = data.lastName;
  if (data.phone !== undefined) update.phone = data.phone;

  if (data.address?.street !== undefined) {
    update['address.street'] = data.address.street;
  }
  if (data.address?.city !== undefined) {
    update['address.city'] = data.address.city;
  }
  if (data.address?.postalCode !== undefined) {
    update['address.postalCode'] = data.address.postalCode;
  }
  await dbConnect();

  const existingUser = await User.findOne({ email: session.user.email })
    .select('termsAccepted')
    .lean();

  if (!existingUser) {
    return NextResponse.json(
      { error: 'Användaren hittades inte' },
      { status: 404 },
    );
  }

  if (!existingUser.termsAccepted) {
    const hasCompleteProfile =
      typeof data.firstName === 'string' &&
      typeof data.lastName === 'string' &&
      typeof data.address?.street === 'string' &&
      typeof data.address?.city === 'string' &&
      typeof data.address?.postalCode === 'string';

    if (!hasCompleteProfile || data.termsAccepted !== true) {
      return NextResponse.json(
        {
          error:
            'Fyll i namn och adress och godkänn villkoren innan du sparar profilen',
        },
        { status: 400 },
      );
    }

    update.termsAccepted = true;
    update.termsAcceptedAt = new Date();
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json(
      { error: 'Inga profiluppgifter att uppdatera' },
      { status: 400 },
    );
  }

  const updatedUser = await User.findOneAndUpdate(
    { email: session.user.email },
    { $set: update },
    { new: true, runValidators: true },
  )
    .select('firstName lastName email phone address profileImageUrl')
    .lean();

  if (!updatedUser) {
    return NextResponse.json(
      { error: 'Användaren hittades inte' },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}

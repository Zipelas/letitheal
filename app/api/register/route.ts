import { dbConnect } from '@/lib/mongoose';
import registerSchema from '@/lib/schemas/registerSchema';
import { uploadProfileImage } from '@/lib/profileImage';
import User from '@/models/User';
import argon2 from 'argon2';
import { fileTypeFromBuffer } from 'file-type';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// API route runs on Node.js runtime for database access

function normalizePhone(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  let cleaned = trimmed.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) {
    cleaned = '+' + cleaned.slice(1).replace(/[^\d]/g, '');
  } else {
    cleaned = cleaned.replace(/[^\d]/g, '');
  }
  return cleaned;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const rawData = {
      firstName: formData.get('firstName') ?? undefined,
      lastName: formData.get('lastName') ?? undefined,
      street: formData.get('street') ?? undefined,
      postalCode: formData.get('postalCode') ?? undefined,
      city: formData.get('city') ?? undefined,
      phone: formData.get('phone') ?? undefined,
      email: formData.get('email') ?? undefined,
      password: formData.get('password') ?? undefined,
      termsAccepted: formData.get('termsAccepted') === 'on',
    };

    const parsed = registerSchema.safeParse(rawData);
    if (!parsed.success) {
      const firstErr = parsed.error.errors[0]?.message || 'Ogiltig data';
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }
    const {
      password,
      firstName,
      lastName,
      street,
      postalCode,
      city,
      phone,
      email,
      termsAccepted,
    } = parsed.data;

    if (!termsAccepted) {
      return NextResponse.json(
        { error: 'Du måste godkänna villkoren' },
        { status: 400 },
      );
    }
    await dbConnect();

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'E-postadressen är redan registrerad' },
        { status: 409 },
      );
    }

    const imageEntry = formData.get('profileImage');
    let profileImageUrl: string | undefined;
    let profileImagePublicId: string | undefined;

    if (imageEntry !== null) {
      if (!(imageEntry instanceof File)) {
        return NextResponse.json(
          { error: 'Ogiltig profilbild' },
          { status: 400 },
        );
      }

      const maxFileSize = 5 * 1024 * 1024;

      if (imageEntry.size === 0 || imageEntry.size > maxFileSize) {
        return NextResponse.json(
          { error: 'Bilden måste vara mindre än 5 MB' },
          { status: 400 },
        );
      }

      const buffer = Buffer.from(await imageEntry.arrayBuffer());
      const detectedType = await fileTypeFromBuffer(buffer);
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

      if (!detectedType || !allowedTypes.has(detectedType.mime)) {
        return NextResponse.json(
          {
            error: 'Bilden måste vara i formatet JPEG, PNG eller WebP',
          },
          { status: 400 },
        );
      }

      const uploadedImage = await uploadProfileImage(buffer);
      profileImageUrl = uploadedImage.url;
      profileImagePublicId = uploadedImage.publicId;
    }

    const passwordHash = await argon2.hash(password);

    const user = await User.create({
      firstName,
      lastName,
      address: {
        street,
        city,
        postalCode,
      },
      phone: phone ? normalizePhone(phone) : undefined,
      email,
      termsAccepted: !!termsAccepted,
      termsAcceptedAt: termsAccepted ? new Date() : undefined,
      role: 'user',
      passwordHash,
      profileImageUrl,
      profileImagePublicId,
    });

    return NextResponse.json(
      { id: user._id, email: user.email },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error('Register API error:', error);
    return NextResponse.json({ error: 'Serverfel' }, { status: 500 });
  }
}

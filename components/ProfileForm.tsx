'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type ProfileData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
  };
  profileImageUrl: string | null;
  termsAccepted: boolean;
};

type ProfileFormProps = {
  user: ProfileData;
};

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const payload = {
      firstName: String(formData.get('firstName') ?? ''),
      lastName: String(formData.get('lastName') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      address: {
        street: String(formData.get('street') ?? ''),
        city: String(formData.get('city') ?? ''),
        postalCode: String(formData.get('postalCode') ?? ''),
      },
      ...(!user.termsAccepted && {
        termsAccepted: formData.has('termsAccepted'),
      }),
    };

    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error ?? 'Kunde inte spara profilen');
        return;
      }

      setMessage('Profilen har sparats');
      router.refresh();
    } catch {
      setMessage('Ett nätverksfel inträffade. Försök igen.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='space-y-4'>
      <div className='flex flex-col gap-4'>
        {user.profileImageUrl ? (
          <Image
            src={user.profileImageUrl}
            alt='Profilbild'
            width={120}
            height={120}
            className='h-[120px] w-[120px] rounded-full border-2 border-[#174F2A] object-cover'
          />
        ) : (
          <div
            className='flex h-[120px] w-[120px] items-center justify-center rounded-full border-2 border-[#174F2A] bg-[#F0FFF0] text-sm text-[#2E7D32]'
            role='img'
            aria-label='Ingen profilbild'>
            Ingen bild
          </div>
        )}

        <label className='flex flex-col'>
          <span className='mb-1'>Förnamn</span>
          <input
            name='firstName'
            defaultValue={user.firstName}
            required
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <label className='flex flex-col'>
          <span className='mb-1'>Efternamn</span>
          <input
            name='lastName'
            defaultValue={user.lastName}
            required
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <label className='flex flex-col'>
          <span className='mb-1'>Gatuadress</span>
          <input
            name='street'
            defaultValue={user.address.street}
            required
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <label className='flex flex-col'>
          <span className='mb-1'>Postnummer</span>
          <input
            name='postalCode'
            defaultValue={user.address.postalCode}
            required
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <label className='flex flex-col'>
          <span className='mb-1'>Stad</span>
          <input
            name='city'
            defaultValue={user.address.city}
            required
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <label className='flex flex-col'>
          <span className='mb-1'>Telefon</span>
          <input
            name='phone'
            type='tel'
            defaultValue={user.phone}
            className='border border-[#2e7d32] rounded-md p-2'
          />
        </label>

        <p>E-post: {user.email} (ändras via ett separat verifieringsflöde)</p>

        {!user.termsAccepted && (
          <>
            <label className='inline-flex items-center gap-2 cursor-pointer'>
              <input
                name='termsAccepted'
                type='checkbox'
                required
                className='h-5 w-5 accent-[#2e7d32] border-2 border-[#2e7d32] rounded-sm cursor-pointer'
              />
              <span>Jag godkänner villkoren</span>
            </label>
            <p className='text-sm text-gray-600'>
              Jag samtycker till att mina personuppgifter lagras och behandlas
              enligt GDPR.
            </p>
          </>
        )}

        <button
          type='submit'
          disabled={isSaving}
          className='login-button px-4 py-2 disabled:opacity-50'>
          {isSaving ? 'Sparar...' : 'Spara ändringar'}
        </button>

        <p aria-live='polite'>{message}</p>
      </div>
    </form>
  );
}

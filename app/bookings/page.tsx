'use client';

import DatePicker from '@/components/DatePicker';
import RedStar from '@/components/RedStar';
import TimePicker from '@/components/TimePicker';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';

// Allowed time slot IDs (aligned with TimePicker DEFAULT_SLOTS)
const ALLOWED_SLOT_IDS = [
  '09:00-09:45',
  '10:00-10:45',
  '11:00-11:45',
  '13:00-13:45',
  '14:00-14:45',
  '15:00-15:45',
  '16:00-16:45',
] as const;

const BookingSchema = z.object({
  scheduledDate: z
    .string()
    .min(1, 'Datum är obligatoriskt')
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: 'Ogiltigt datum',
    })
    .refine(
      (val) => {
        const d = new Date(val);
        const dDay = new Date(d);
        dDay.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return dDay >= today;
      },
      {
        message: 'Datum kan inte vara i det förflutna',
      },
    ),
  scheduledTime: z
    .string()
    .min(1, 'Tid är obligatoriskt')
    .refine((val) => /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(val), {
      message: 'Ogiltigt tidsformat',
    })
    .refine(
      (val) =>
        ALLOWED_SLOT_IDS.includes(val as (typeof ALLOWED_SLOT_IDS)[number]),
      {
        message: 'Välj en giltig tidslucka',
      },
    ),
  mode: z.enum(['onsite', 'online'], {
    required_error: 'Välj bokningsläge',
    invalid_type_error: 'Ogiltigt bokningsläge',
  }),
  firstName: z.string().trim().min(1, 'Förnamn är obligatoriskt'),
  lastName: z.string().trim().min(1, 'Efternamn är obligatoriskt'),
  street: z.string().trim().min(1, 'Gatuadress är obligatoriskt'),
  postalCode: z.string().trim().min(1, 'Postnummer är obligatoriskt'),
  city: z.string().trim().min(1, 'Stad är obligatoriskt'),
  phone: z
    .string()
    .trim()
    .min(1, 'Telefon är obligatoriskt')
    .superRefine((val, ctx) => {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 7) {
        ctx.addIssue({
          code: 'custom',
          message: 'Telefonnumret måste innehålla minst 7 siffror',
        });
      }
      if (digits.length > 12) {
        ctx.addIssue({
          code: 'custom',
          message: 'Telefonnumret får innehålla högst 12 siffror',
        });
      }
      if (!/^\+?[\d\s\-()]+$/.test(val)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Ogiltigt telefonnummerformat',
        });
      }
      if (val.includes('+') && !val.startsWith('+')) {
        ctx.addIssue({
          code: 'custom',
          message: 'Plustecken får bara stå först i numret',
        });
      }
    }),
  email: z.string().trim().toLowerCase().email('Ogiltig e-postadress'),
  termsAccepted: z.coerce.boolean(),
});

export default function BookingsPage() {
  const router = useRouter();
  const { status } = useSession();
  const isAuthed = status === 'authenticated';
  const [error, setError] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [scheduledTime, setScheduledTime] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    // Inject selected date into payload as ISO string (date only)
    if (scheduledDate) {
      formData.set('scheduledDate', scheduledDate.toISOString());
    }
    if (scheduledTime) {
      formData.set('scheduledTime', scheduledTime);
    }
    const payload = Object.fromEntries(formData.entries()) as Record<
      string,
      string
    >;
    const parsed = BookingSchema.safeParse(payload);
    if (!parsed.success) {
      const firstErr = parsed.error.errors[0]?.message || 'Ogiltig data';
      setError(firstErr);
      return;
    }
    if (!parsed.data.termsAccepted) {
      setError('Du måste godkänna villkoren');
      return;
    }
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Kunde inte skapa bokningen');
        return;
      }
      const data = (await res.json()) as { id: string };
      router.push(`/bookings/${data.id}`);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Booking failed:', err);
      }
      setError('Något gick fel. Försök igen.');
    }
  };
  if (status === 'loading') {
    return (
      <div className='fixed inset-0 z-30 flex items-center justify-center backdrop-blur-sm bg-black/20 p-4'>
        <div className='border-2 border-[#174F2A] rounded-xl p-6 bg-(--background) text-inter-sans-serif'>
          Laddar...
        </div>
      </div>
    );
  }

  return (
    <div className='fixed inset-0 z-30 flex items-start justify-center backdrop-blur-sm bg-black/20 overflow-y-auto p-4'>
      <section className='relative border-2 border-[#174F2A] rounded-xl w-full sm:max-w-md lg:w-[70vw] lg:max-w-none mx-auto p-6 text-inter-sans-serif bg-(--background) shadow-lg my-8 max-h-[90vh] overflow-y-auto'>
        <div className='sticky top-0 z-10 -mt-2 -mr-2 mb-2 flex justify-end bg-transparent'>
          <button
            aria-label='Stäng'
            title='Stäng'
            onClick={() => router.back()}
            className='h-8 w-8 rounded-full bg-[#BB1716] text-white flex items-center justify-center leading-none hover:bg-[#980e0e] focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer'>
            ×
          </button>
        </div>
        <h1 className='text-quicksand-sans-serif text-2xl sm:text-3xl font-semibold mb-4'>
          Boka tid
        </h1>
        <h3 className='text-quicksand-sans-serif text-sm sm:text-sm font-semibold mb-3'>
          Fält markerade med
          <RedStar />
          är obligatoriska
        </h3>
        {!isAuthed ? (
          <div>
            <p className='text-gray-600 font-bold mb-3'>
              Du måste vara <span className='text-[#BB1716]'>inloggad</span> för
              att boka tid.
            </p>
            <button
              type='button'
              className='login-button font-bold px-4 py-2 cursor-pointer'
              onClick={() => router.push('/login')}>
              Logga in
            </button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className='flex flex-col gap-3'>
            {/* Date + Time row */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <div className='flex flex-col'>
                <label
                  htmlFor='scheduledDate'
                  className='mb-1'>
                  <span className='mb-1 '>
                    Datum{' '}
                    <span
                      className='text-[#BB1716] text-2xl'
                      aria-hidden='true'>
                      *
                    </span>{' '}
                  </span>
                </label>
                <DatePicker
                  value={scheduledDate}
                  onChange={setScheduledDate}
                />
                <input
                  type='hidden'
                  name='scheduledDate'
                  id='scheduledDate'
                  value={scheduledDate ? scheduledDate.toISOString() : ''}
                />
              </div>
              <div className='flex flex-col'>
                <label
                  htmlFor='scheduledTime'
                  className='mb-1'>
                  <span className='mb-1 '>
                    Välj tid
                    <RedStar />
                  </span>
                </label>
                <TimePicker
                  value={scheduledTime}
                  onChange={setScheduledTime}
                  disabled={!scheduledDate}
                />
                <input
                  type='hidden'
                  name='scheduledTime'
                  id='scheduledTime'
                  value={scheduledTime ?? ''}
                />
              </div>
            </div>
            {/* Mode selection: Onsite + Remote under date/time */}
            <div
              className='flex items-center gap-6 mt-2'
              role='radiogroup'
              aria-label='Bokningsläge'>
              <label className='inline-flex items-center gap-2 cursor-pointer select-none'>
                <input
                  type='radio'
                  name='mode'
                  value='onsite'
                  required
                  className='h-5 w-5 accent-[#2e7d32] border-2 border-[#2e7d32] rounded-sm cursor-pointer'
                />
                <span>
                  Reiki på plats
                  <RedStar />
                </span>
              </label>
              <label className='inline-flex items-center gap-2 cursor-pointer select-none'>
                <input
                  type='radio'
                  name='mode'
                  value='online'
                  className='h-5 w-5 accent-[#2e7d32] border-2 border-[#2e7d32] rounded-sm cursor-pointer'
                />
                <span>
                  Reiki online
                  <RedStar />
                </span>
              </label>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Förnamn
                  <RedStar />
                </span>
                <input
                  name='firstName'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='Peter'
                />
              </label>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Efternamn
                  <RedStar />
                </span>
                <input
                  name='lastName'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='Andersson'
                />
              </label>
            </div>
            <label className='flex flex-col'>
              <span className='mb-1'>
                Gatuadress
                <RedStar />
              </span>
              <input
                name='street'
                className='border border-[#2e7d32] rounded-md p-2'
                placeholder='Vasagatan 7'
              />
            </label>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Postnummer
                  <RedStar />
                </span>
                <input
                  name='postalCode'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='13198'
                />
              </label>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Stad
                  <RedStar />
                </span>
                <input
                  name='city'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='Stockholm'
                />
              </label>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <label className='flex flex-col'>
                <span className='mb-1'>Telefon</span>
                <input
                  name='phone'
                  type='tel'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='031-12 34 56'
                />
              </label>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  E-post
                  <RedStar />
                </span>
                <input
                  name='email'
                  type='email'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='exempel@gmail.com'
                />
              </label>
            </div>
            {/* Terms acceptance */}
            <label className='inline-flex items-center gap-2 mt-1 text-inter-sans-serif cursor-pointer'>
              <input
                name='termsAccepted'
                type='checkbox'
                className='h-5 w-5 accent-[#2e7d32] border-2 border-[#2e7d32] rounded-sm cursor-pointer'
              />
              <span>
                Jag godkänner villkoren
                <RedStar />
              </span>
            </label>
            <p className='text-sm text-gray-600 -mt-1 text-inter-sans-serif'>
              Jag godkänner villkoren och samtycker till att mina
              personuppgifter lagras i en databas och behandlas enligt GDPR.
            </p>
            {error && <p className='text-[#BB1716] text-sm'>{error}</p>}
            <button
              type='submit'
              className='login-button font-bold px-4 py-2 w-fit self-start cursor-pointer'>
              Fortsätt
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

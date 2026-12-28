'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type BookingActionsProps = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  scheduledAt: string;
  mode: 'onsite' | 'online';
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
};

type ApiError = { error?: string };

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

async function getErrorMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as ApiError;
  return body.error ?? 'Något gick fel. Försök igen.';
}

export default function BookingActions({
  id,
  firstName,
  lastName,
  email,
  phone,
  scheduledAt,
  mode,
  status,
}: BookingActionsProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || deleting) return;

    setSaving(true);
    setMessage('');
    setError('');

    const formData = new FormData(event.currentTarget);
    const dateValue = String(formData.get('scheduledAt') ?? '');
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      setError('Ange ett giltigt datum och en giltig tid.');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`/api/bookings?id=${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: String(formData.get('firstName') ?? ''),
          lastName: String(formData.get('lastName') ?? ''),
          email: String(formData.get('email') ?? ''),
          phone: String(formData.get('phone') ?? ''),
          scheduledAt: date.toISOString(),
          mode: String(formData.get('mode') ?? ''),
          status: String(formData.get('status') ?? ''),
        }),
      });

      if (!response.ok) {
        setError(await getErrorMessage(response));
        return;
      }

      setMessage('Bokningen har sparats.');
      router.refresh();
    } catch {
      setError('Kunde inte nå servern. Kontrollera anslutningen och försök igen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (saving || deleting) return;
    if (!window.confirm('Vill du ta bort bokningen permanent?')) return;

    setDeleting(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `/api/bookings?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );

      if (!response.ok) {
        setError(await getErrorMessage(response));
        return;
      }

      router.refresh();
    } catch {
      setError('Kunde inte nå servern. Kontrollera anslutningen och försök igen.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className='mt-4 border-t border-[#2e7d32]/30 pt-4'>
      <form onSubmit={handleSave} className='space-y-3'>
        <fieldset disabled={saving || deleting} className='space-y-3'>
          <legend className='font-semibold'>Redigera bokning</legend>

          <div className='grid gap-3 sm:grid-cols-2'>
            <label className='block text-sm'>
              Förnamn
              <input
                name='firstName'
                defaultValue={firstName}
                required
                maxLength={100}
                autoComplete='given-name'
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'
              />
            </label>
            <label className='block text-sm'>
              Efternamn
              <input
                name='lastName'
                defaultValue={lastName}
                required
                maxLength={100}
                autoComplete='family-name'
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'
              />
            </label>
            <label className='block text-sm'>
              E-post
              <input
                name='email'
                type='email'
                defaultValue={email}
                required
                autoComplete='email'
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'
              />
            </label>
            <label className='block text-sm'>
              Telefon
              <input
                name='phone'
                type='tel'
                defaultValue={phone}
                autoComplete='tel'
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'
              />
            </label>
            <label className='block text-sm'>
              Datum och tid
              <input
                name='scheduledAt'
                type='datetime-local'
                defaultValue={toLocalDateTime(scheduledAt)}
                required
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'
              />
            </label>
            <label className='block text-sm'>
              Behandlingsform
              <select
                name='mode'
                defaultValue={mode}
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'>
                <option value='onsite'>På plats</option>
                <option value='online'>Online</option>
              </select>
            </label>
            <label className='block text-sm sm:col-span-2'>
              Status
              <select
                name='status'
                defaultValue={status}
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2'>
                <option value='pending'>Väntar</option>
                <option value='confirmed'>Bekräftad</option>
                <option value='cancelled'>Avbokad</option>
                <option value='completed'>Genomförd</option>
              </select>
            </label>
          </div>
        </fieldset>

        <button
          type='submit'
          disabled={saving || deleting}
          className='login-button cursor-pointer px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60'>
          {saving ? 'Sparar…' : 'Spara ändringar'}
        </button>
      </form>

      <button
        type='button'
        onClick={handleDelete}
        disabled={saving || deleting}
        className='logout-button ml-2 cursor-pointer px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60'>
        {deleting ? 'Tar bort…' : 'Ta bort bokning'}
      </button>

      <p aria-live='polite' className='mt-2 text-sm text-green-800'>
        {message}
      </p>
      {error && (
        <p role='alert' className='mt-2 text-sm text-red-700'>
          {error}
        </p>
      )}
    </div>
  );
}

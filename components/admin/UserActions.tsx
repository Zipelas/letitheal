'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type UserActionsProps = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'user' | 'admin';
  isCurrentAdmin: boolean;
};

type ApiError = { error?: string };

async function getErrorMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as ApiError;
  return body.error ?? 'Något gick fel. Försök igen.';
}

export default function UserActions({
  id,
  firstName,
  lastName,
  phone,
  role,
  isCurrentAdmin,
}: UserActionsProps) {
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

    try {
      const response = await fetch(`/api/users?id=${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: String(formData.get('firstName') ?? ''),
          lastName: String(formData.get('lastName') ?? ''),
          phone: String(formData.get('phone') ?? ''),
          role: isCurrentAdmin
            ? role
            : String(formData.get('role') ?? ''),
        }),
      });

      if (!response.ok) {
        setError(await getErrorMessage(response));
        return;
      }

      setMessage('Användaren har sparats.');
      router.refresh();
    } catch {
      setError('Kunde inte nå servern. Kontrollera anslutningen och försök igen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (saving || deleting) return;
    if (isCurrentAdmin) {
      setError('Du kan inte ta bort ditt eget administratörskonto här.');
      return;
    }
    if (
      !window.confirm(
        'Vill du ta bort användaren permanent? Denna åtgärd kan inte ångras.',
      )
    ) {
      return;
    }

    setDeleting(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch(`/api/users?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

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
          <legend className='font-semibold'>Redigera användare</legend>

          <div className='grid gap-3 sm:grid-cols-2'>
            <label className='block text-sm'>
              Förnamn
              <input
                name='firstName'
                defaultValue={firstName}
                required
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
                autoComplete='family-name'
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
              Roll
              <select
                name='role'
                defaultValue={role}
                disabled={isCurrentAdmin}
                className='mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2 disabled:bg-gray-100'>
                <option value='user'>Användare</option>
                <option value='admin'>Administratör</option>
              </select>
              {isCurrentAdmin && (
                <span className='mt-1 block text-xs text-gray-600'>
                  Du kan inte ändra din egen roll här.
                </span>
              )}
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
        disabled={saving || deleting || isCurrentAdmin}
        className='logout-button ml-2 cursor-pointer px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60'>
        {deleting ? 'Tar bort…' : 'Ta bort användare'}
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

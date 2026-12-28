'use client';

import PasswordVisibility from '@/components/PasswordVisibility';
import ProfileImagePicker from '@/components/ProfileImagePicker';
import RedCloseButton from '@/components/RedCloseButton';
import RedStar from '@/components/RedStar';
import loginSchema from '@/lib/schemas/loginSchema';
import registerSchema from '@/lib/schemas/registerSchema';
import { signIn } from 'next-auth/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message ?? 'Ogiltiga inloggningsuppgifter';
      setLoginError(firstErr);
      return;
    }

    if (submitting) return;
    setLoginError(null);
    setSubmitting(true);
    if (!email.includes('@')) {
      setLoginError('E-post måste innehålla @');
      setSubmitting(false);
      return;
    }
    try {
      const res = (await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl: '/',
      })) as { error?: string; url?: string } | null;
      if (!res || res.error) {
        setLoginError('Felaktig e-post eller lösenord.');
        return;
      }
      setLoginError(null);
      const url = (res && 'url' in res && res.url) || '/';
      router.replace(url);
      router.refresh();
    } catch {
      setLoginError('Kunde inte logga in just nu. Försök igen.');
    } finally {
      setSubmitting(false);
    }
  };

  const [showRegister, setShowRegister] = useState(false);

  const onRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      email: formData.get('email'),
      password: formData.get('password'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      address: {
        street: formData.get('street'),
        postalCode: formData.get('postalCode'),
        city: formData.get('city'),
      },
      phone: formData.get('phone') ?? undefined,
      termsAccepted: formData.has('termsAccepted'),
    };
    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message ?? 'Ogiltiga inloggningsuppgifter';
      setRegisterError(firstErr);
      return;
    }
    if (!parsed.data.termsAccepted) {
      setRegisterError('Du måste godkänna villkoren');
      return;
    }

    if (profileImage) {
      formData.set('profileImage', profileImage);
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json();
        setRegisterError(data.error || 'Registreringen misslyckades');
        return;
      }
      setRegisterError(null);
      setShowRegister(false);
      setProfileImage(null);
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Registrering misslyckades:', error);
      }
      setRegisterError('Något gick fel. Försök igen.');
    }
  };

  return (
    <div className='fixed inset-0 z-30 flex items-start justify-center backdrop-blur-sm bg-black/20 overflow-y-auto p-4'>
      <section className='relative border-2 border-[#174F2A] rounded-xl max-w-md w-full mx-auto p-6 text-inter-sans-serif bg-(--background) shadow-lg my-8 max-h-[90vh] overflow-y-auto'>
        <div className='sticky top-0 z-10 -mt-2 -mr-2 mb-2 flex justify-end bg-transparent'>
          <RedCloseButton />
        </div>
        <h1 className='text-quicksand-sans-serif text-2xl sm:text-3xl font-semibold mb-4'>
          Logga in
        </h1>
        <form
          onSubmit={onSubmit}
          className='flex flex-col gap-3'>
          <label className='flex flex-col'>
            <span className='mb-1'>E-post</span>
            <input
              name='email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='border border-[#2e7d32] rounded-md p-2'
              placeholder='exempel@gmail.com'
              required
            />
          </label>
          <label className='flex flex-col'>
            <span className='mb-1'>Lösenord</span>
            <div className='relative'>
              <input
                name='password'
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className='border border-[#2e7d32] rounded-md p-2 pr-10 w-full'
                placeholder='********'
                required
              />
              <PasswordVisibility
                showPassword={showPassword}
                setShowPassword={setShowPassword}
              />
            </div>
          </label>
          {loginError && (
            <p
              className='text-[#BB1716] text-sm mt-1'
              role='alert'>
              {loginError}
            </p>
          )}
          <button
            type='submit'
            disabled={submitting}
            className='login-button font-bold px-4 py-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer'>
            {submitting ? 'Loggar in…' : 'Logga in'}
          </button>
          <button
            type='button'
            className='mt-2 underline text-inter-sans-serif cursor-pointer'
            onClick={() => setShowRegister(true)}>
            Skapa konto
          </button>
          <div className='flex flex-row items-center gap-8'>
            <span>Logga in med GitHub:</span>
            <button
              onClick={() => signIn('github', { callbackUrl: '/' })}
              type='button'
              className='mt-2 underline text-inter-sans-serif cursor-pointer'>
              <Image
                src='/buttons/github_button.svg'
                alt='Logga in med GitHub'
                width={150}
                height={50}
              />
            </button>
          </div>
        </form>
        {showRegister && (
          <div className='mt-6 border-t pt-6'>
            <h2 className='text-quicksand-sans-serif text-2xl sm:text-3xl font-semibold mb-3'>
              Skapa konto
            </h2>
            <h3 className='text-quicksand-sans-serif text-sm sm:text-sm font-semibold mb-3'>
              Fält markerade med <RedStar />
              är obligatoriska
            </h3>
            <form
              noValidate
              onSubmit={onRegister}
              className='flex flex-col gap-3'>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Förnamn <RedStar />
                </span>
                <input
                  name='firstName'
                  required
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
                  required
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='Andersson'
                />
              </label>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Gatuadress
                  <RedStar />
                </span>
                <input
                  name='street'
                  required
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
                    required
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
                    required
                    className='border border-[#2e7d32] rounded-md p-2'
                    placeholder='Stockholm'
                  />
                </label>
              </div>
              <label className='flex flex-col'>
                <span className='mb-1'>Telefon</span>
                <input
                  name='phone'
                  type='tel'
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='0709123456'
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
                  required
                  className='border border-[#2e7d32] rounded-md p-2'
                  placeholder='exempel@gmail.com'
                />
              </label>
              <label className='flex flex-col'>
                <span className='mb-1'>
                  Lösenord
                  <RedStar />
                </span>
                <div className='relative'>
                  <input
                    name='password'
                    type={showRegisterPassword ? 'text' : 'password'}
                    required
                    className='border border-[#2e7d32] rounded-md p-2 pr-10 w-full'
                    placeholder='********'
                  />
                  <PasswordVisibility
                    showPassword={showRegisterPassword}
                    setShowPassword={setShowRegisterPassword}
                  />
                </div>
              </label>
              <ProfileImagePicker
                file={profileImage}
                onFileChange={setProfileImage}
              />
              <label className='inline-flex items-center gap-2 cursor-pointer'>
                <input
                  name='termsAccepted'
                  type='checkbox'
                  required
                  className='h-5 w-5 accent-[#2e7d32] border-2 border-[#2e7d32] rounded-sm cursor-pointer'
                />
                <span>
                  Jag godkänner villkoren{' '}
                  <span
                    className='text-[#BB1716] text-2xl'
                    aria-hidden='true'>
                    *
                  </span>{' '}
                </span>
              </label>
              <p className='text-sm text-gray-600 -mt-1'>
                Jag godkänner villkoren och samtycker till att mina
                personuppgifter lagras i en databas och behandlas enligt GDPR.
              </p>
              {registerError && (
                <p
                  className='text-[#BB1716] text-sm mt-1'
                  role='alert'>
                  {registerError}
                </p>
              )}
              <div className='flex gap-3'>
                <button
                  type='submit'
                  className='login-button font-bold px-4 py-2 cursor-pointer'>
                  Skapa konto
                </button>
                <button
                  type='button'
                  className='font-medium underline cursor-pointer'
                  onClick={() => setShowRegister(false)}>
                  Avbryt
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}

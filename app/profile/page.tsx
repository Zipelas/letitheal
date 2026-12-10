'use client';

import Paragraph from '@/components/Paragraph';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function Profile() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthed = status === 'authenticated';
  const userName = session?.user?.firstName ?? null;
  const profileImageUrl = session?.user?.profileImageUrl ?? null;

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
          Välkommen till din profil{userName ? `, ${userName}` : ''}!
        </h1>
        <hr className='w-full border-t border-2 border-[#174F2A]' />
        {status === 'loading' ? (
          <div className='mt-4'>
            <Paragraph>Laddar profil...</Paragraph>
          </div>
        ) : isAuthed ? (
          <div className='mt-4'>
            <Paragraph className='text-inter-sans-serif text-base mb-2'>
              {userName ? `Hej ${userName}!` : 'Hej!'} Här kan du se din
              profilinformation och hantera dina inställningar.
            </Paragraph>
            <div className='mt-4 flex justify-center'>
              {profileImageUrl ? (
                <Image
                  src={profileImageUrl}
                  alt='Profilbild'
                  width={64}
                  height={64}
                  className='h-16 w-16 rounded-full object-cover'
                />
              ) : (
                <div className='w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center'>
                  <span className='text-gray-500'>Ingen bild</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className='mt-4'>
            <Paragraph className='text-inter-sans-serif text-base mb-2'>
              Du måste vara inloggad för att se din profil.
            </Paragraph>
          </div>
        )}
      </section>
    </div>
  );
}

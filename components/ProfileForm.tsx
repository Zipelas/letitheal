'use client';

import Image from 'next/image';

type ProfileFormProps = {
  profileImageUrl: string | null;
};

export default function ProfileForm({ profileImageUrl }: ProfileFormProps) {
  return (
    <form className='space-y-4'>
      <div className='flex items-center gap-4'>
        {profileImageUrl ? (
          <Image
            src={profileImageUrl}
            alt='Visar användarens profilbild'
            width={120}
            height={120}
            className='h-[120px] w-[120px] rounded-full border-5 border-[#174F2A] object-cover'
          />
        ) : (
          <div
            className='flex h-[120px] w-[120px] items-center justify-center rounded-full border-5 border-[#174F2A] bg-[#F0FFF0] text-sm text-[#2E7D32]'
            role='img'
            aria-label='Ingen profilbild'>
            Ingen bild
          </div>
        )}
      </div>
    </form>
  );
}

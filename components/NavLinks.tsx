'use client';

import Image from 'next/image';
import Link from 'next/link';
import AuthButton from './AuthButton';

type NavLinksProps = {
  isAdmin: boolean;
  isAuthed: boolean;
  profileImageUrl: string | null;
  userName: string | null;
  layout: 'desktop' | 'mobile';
  onLinkClick?: () => void;
};

export default function NavLinks({
  isAuthed,
  profileImageUrl,
  userName,
  layout,
  onLinkClick,
  isAdmin,
}: NavLinksProps) {
  const isDesktop = layout === 'desktop';
  const linkClassName = isDesktop
    ? 'text-inter-sans-serif font-medium px-3 py-1 text-base whitespace-nowrap hover:border-[#2e7d32] hover:border-2 rounded-lg transition'
    : 'block rounded-md px-3 py-2 text-sm text-inter-sans-serif font-medium hover:bg-[#2e7d32]/20';
  const authContainerClassName = isDesktop ? '' : 'pt-2';
  const authButtonClassName = isDesktop
    ? 'text-base px-4 py-2 whitespace-nowrap cursor-pointer'
    : 'w-full text-sm px-4 py-3 whitespace-nowrap cursor-pointer';

  return (
    <>
      {isAuthed && (profileImageUrl || userName) && (
        <li
          className={
            isDesktop
              ? 'flex items-center gap-2'
              : 'flex w-full items-center justify-between'
          }>
          {userName && (
            <span className='font-bold text-inter-sans-serif'>{userName}</span>
          )}
          {profileImageUrl && (
            <Image
              src={profileImageUrl}
              alt='Användarens profilbild'
              aria-hidden='true'
              width={40}
              height={40}
              className='h-10 w-10 rounded-full border-2 border-[#174F2A] object-cover'
            />
          )}
        </li>
      )}
      <li>
        <Link
          href='/#onSite'
          className={linkClassName}
          onClick={onLinkClick}>
          På plats
        </Link>
      </li>
      <li>
        <Link
          href='/#online'
          className={linkClassName}
          onClick={onLinkClick}>
          Online
        </Link>
      </li>
      {isAuthed && (
        <li>
          <Link
            href='/profile'
            className={linkClassName}
            onClick={onLinkClick}>
            Min profil
          </Link>
        </li>
      )}
      {isAuthed && (
        <li>
          <Link
            href='/bookings'
            className={linkClassName}
            onClick={onLinkClick}>
            Boka
          </Link>
        </li>
      )}
      {isAuthed && (
        <li>
          <Link
            href='/bookings/mine'
            className={linkClassName}
            onClick={onLinkClick}>
            Mina bokningar
          </Link>
        </li>
      )}
      {isAdmin && (
        <li>
          <Link
            href='/admin'
            className={linkClassName}
            onClick={onLinkClick}>
            Admin
          </Link>
        </li>
      )}
      <li>
        <Link
          href='/about-dev'
          className={linkClassName}
          onClick={onLinkClick}>
          Om utvecklaren
        </Link>
      </li>
      <li className={authContainerClassName}>
        <AuthButton className={authButtonClassName} />
      </li>
    </>
  );
}

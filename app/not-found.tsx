import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className='flex min-h-[calc(100vh-64px)] flex-col items-center gap-6 px-6 py-8 sm:min-h-[calc(100vh-72px)]'>
      <Image
        src='/images/notFound.png'
        alt='Sidan hittades inte'
        width={1662}
        height={537}
        className='h-auto w-full max-w-5xl'
        priority
      />
      <div className='text-center'>
        <h2>404 – Sidan hittades inte</h2>
        <p>Kunde inte hitta sidan du letade efter.</p>
      </div>
      <Link
        href='/'
        className='login-button mt-auto cursor-pointer px-4 py-2 font-bold'>
        Startsidan
      </Link>
    </div>
  );
}

import ProfileForm from '@/components/ProfileForm';
import RedCloseButton from '@/components/RedCloseButton';
import { getSession } from '@/lib/auth';
import { dbConnect } from '@/lib/mongoose';
import User from '@/models/User';
import { redirect } from 'next/navigation';

export default async function ProfilePage() {
  const session = await getSession();

  if (!session?.user?.email) {
    redirect('/login');
  }

  await dbConnect();

  const user = await User.findOne({ email: session.user.email })
    .select(
      'firstName lastName email phone address profileImageUrl termsAccepted',
    )
    .lean();

  if (!user) {
    // Visa ett lämpligt fel eller hantera att kontot saknas.
    console.error('Användaren hittades inte.');
    redirect('/login');
  }

  // Rendera profilen med user-data här.

  return (
    <div className='fixed inset-0 z-30 flex items-start justify-center backdrop-blur-sm bg-black/20 overflow-y-auto p-4'>
      <section className='relative border-2 border-[#174F2A] rounded-xl w-full sm:max-w-md lg:w-[70vw] lg:max-w-none mx-auto p-6 text-inter-sans-serif bg-(--background) shadow-lg my-8 max-h-[90vh] overflow-y-auto'>
        <div className='sticky top-0 z-10 -mt-2 -mr-2 mb-2 flex justify-end bg-transparent'>
          <RedCloseButton />
        </div>
        <h1 className='text-quicksand-sans-serif text-2xl sm:text-3xl font-semibold mb-4'>
          Min profil
        </h1>
        <ProfileForm
          user={{
            firstName: user.firstName ?? '',
            lastName: user.lastName ?? '',
            email: user.email,
            phone: user.phone ?? '',
            address: {
              street: user.address?.street ?? '',
              city: user.address?.city ?? '',
              postalCode: user.address?.postalCode ?? '',
            },
            profileImageUrl: user.profileImageUrl ?? null,
            termsAccepted: user.termsAccepted,
          }}
        />
      </section>
    </div>
  );
}

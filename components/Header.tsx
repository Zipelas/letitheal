import { getSession } from '@/lib/auth';
import { dbConnect } from '@/lib/mongoose';
import User from '@/models/User';
import type { Session } from 'next-auth';
import DesktopNav from './DesktopNav';
import Logo from './Logo';
import MobileNav from './MobileNav';

const Header = async () => {
  let session: Session | null = null;
  let isAdmin = false;

  try {
    session = await getSession();
  } catch {
    session = null;
  }

  if (session?.user?.email) {
    await dbConnect();
    const user = await User.findOne({
      email: session.user.email.trim().toLowerCase(),
    })
      .select('role')
      .lean();
    isAdmin = user?.role === 'admin';
  }

  return (
    <header className='site-header flex flex-row items-center justify-between px-4 shadow-sm'>
      <Logo />
      <DesktopNav
        isAdmin={isAdmin}
        isAuthed={!!session}
        profileImageUrl={session?.user?.profileImageUrl ?? null}
        userName={session?.user?.firstName ?? null}
      />
      <MobileNav
        isAdmin={isAdmin}
        isAuthed={!!session}
        profileImageUrl={session?.user?.profileImageUrl ?? null}
        userName={session?.user?.firstName ?? null}
      />
    </header>
  );
};

export default Header;

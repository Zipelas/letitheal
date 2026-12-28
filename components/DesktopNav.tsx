import NavLinks from './NavLinks';

type DesktopNavProps = {
  isAdmin: boolean;
  isAuthed: boolean;
  profileImageUrl: string | null;
  userName: string | null;
};

export default function DesktopNav({
  isAdmin,
  isAuthed,
  profileImageUrl,
  userName,
}: DesktopNavProps) {
  return (
    <nav
      className='hidden lg:block'
      aria-label='Huvudmeny'>
      <ul className='flex items-center gap-3 whitespace-nowrap'>
        <NavLinks
          isAdmin={isAdmin}
          isAuthed={isAuthed}
          profileImageUrl={profileImageUrl}
          userName={userName}
          layout='desktop'
        />
      </ul>
    </nav>
  );
}

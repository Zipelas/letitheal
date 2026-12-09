import NavLinks from './NavLinks';

type DesktopNavProps = {
  isAuthed: boolean;
  profileImageUrl: string | null;
};

export default function DesktopNav({
  isAuthed,
  profileImageUrl,
}: DesktopNavProps) {
  return (
    <nav
      className='hidden lg:block'
      aria-label='Huvudmeny'>
      <ul className='flex items-center gap-3 whitespace-nowrap'>
        <NavLinks
          isAuthed={isAuthed}
          profileImageUrl={profileImageUrl}
          layout='desktop'
        />
      </ul>
    </nav>
  );
}

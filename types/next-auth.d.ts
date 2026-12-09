import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      profileImageUrl: string | null;
      firstName: string | null;
      lastName: string | null;
    } & DefaultSession['user'];
  }

  interface User {
    profileImageUrl?: string | null;
    firstName?: string | null;
    lastName?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    profileImageUrl?: string | null;
    firstName?: string | null;
    lastName?: string | null;
  }
}

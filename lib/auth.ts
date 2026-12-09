import { dbConnect } from '@/lib/mongoose';
import User from '@/models/User';
import argon2 from 'argon2';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        await dbConnect();
        const user = await User.findOne({ email: credentials.email }).lean();
        if (!user || !user.passwordHash) return null;
        const ok = await argon2.verify(user.passwordHash, credentials.password);
        if (!ok) return null;
        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          profileImageUrl: user.profileImageUrl ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.profileImageUrl = user.profileImageUrl ?? null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.profileImageUrl = token.profileImageUrl ?? null;
      }

      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
};

export const getSession = () => getServerSession(authOptions);

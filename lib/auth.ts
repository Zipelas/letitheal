import { dbConnect } from '@/lib/mongoose';
import User from '@/models/User';
import argon2 from 'argon2';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import githubProvider from 'next-auth/providers/github';

const githubClientId = process.env.GITHUB_ID;
const githubClientSecret = process.env.GITHUB_SECRET;

if (!githubClientId || !githubClientSecret) {
  throw new Error('GITHUB_ID and GITHUB_SECRET must be set');
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  providers: [
    githubProvider({
      clientId: githubClientId,
      clientSecret: githubClientSecret,
      issuer: 'https://github.com/login/oauth',
    }),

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
          name:
            [user.firstName, user.lastName].filter(Boolean).join(' ') || null,
          firstName: user.firstName ?? null,
          lastName: user.lastName ?? null,
          email: user.email,
          profileImageUrl: user.profileImageUrl ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'github') return true;

      const githubId = account.providerAccountId;
      const email = user.email?.trim().toLowerCase();

      if (!githubId || !email) return false;

      await dbConnect();

      const existingGithubUser = await User.findOne({ githubId }).lean();

      if (existingGithubUser) {
        user.firstName = existingGithubUser.firstName ?? null;
        user.lastName = existingGithubUser.lastName ?? null;
        user.profileImageUrl =
          existingGithubUser.profileImageUrl ?? user.image ?? null;
        return true;
      }

      const existingEmailUser = await User.findOne({ email }).select('_id').lean();
      if (existingEmailUser) return false;

      const createdUser = await User.create({
        githubId,
        email,
        role: 'user',
        termsAccepted: false,
        profileImageUrl: user.image ?? undefined,
      });

      user.profileImageUrl = createdUser.profileImageUrl ?? null;
      user.firstName = createdUser.firstName ?? null;
      user.lastName = createdUser.lastName ?? null;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.profileImageUrl = user.profileImageUrl ?? null;
        token.name = user.name ?? null;
        token.firstName = user.firstName ?? null;
        token.lastName = user.lastName ?? null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.profileImageUrl = token.profileImageUrl ?? null;
        session.user.name = token.name ?? null;
        session.user.firstName = token.firstName ?? null;
        session.user.lastName = token.lastName ?? null;
      }

      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
};

export const getSession = () => getServerSession(authOptions);

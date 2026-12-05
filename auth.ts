import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize(c) {
        const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return null;
        if (c?.email !== ADMIN_EMAIL || c?.password !== ADMIN_PASSWORD) return null;
        return { id: '1', name: 'Bishopric', email: ADMIN_EMAIL };
      },
    }),
  ],
});
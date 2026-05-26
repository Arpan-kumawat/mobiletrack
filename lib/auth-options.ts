import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getEnv, isProduction } from "@/lib/env";

export function getAuthOptions(): NextAuthOptions {
  const env = getEnv();

  return {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
          if (
            credentials?.email === env.ADMIN_EMAIL &&
            credentials?.password === env.ADMIN_PASSWORD
          ) {
            return {
              id: "admin",
              email: env.ADMIN_EMAIL,
              name: "Admin",
            };
          }
          return null;
        },
      }),
    ],
    session: {
      strategy: "jwt",
      maxAge: 60 * 60 * 12,
    },
    pages: { signIn: "/login" },
    useSecureCookies: isProduction(),
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.email = user.email;
          token.name = user.name;
        }
        return token;
      },
      async session({ session, token }) {
        if (session.user) {
          session.user.email = token.email as string;
          session.user.name = token.name as string;
        }
        return session;
      },
    },
    secret: env.NEXTAUTH_SECRET,
  };
}

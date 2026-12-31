// Auth.js (NextAuth v5): phone/email + password login with bcrypt.
// Login attempts are rate limited through MongoDB (serverless-safe).
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { User as UserModel } from "@/models/User";
import { checkRateLimit } from "@/services/rateLimit";

// DEV/PREVIEW ONLY: the sandbox preview shows the site inside an iframe,
// where browsers drop SameSite=Lax cookies — login silently fails there.
// Set DEV_IFRAME_COOKIES=true in .env.local to switch the auth cookies to
// SameSite=None + Secure (HTTPS only). LEAVE IT EMPTY IN PRODUCTION.
const iframeCookies = process.env.DEV_IFRAME_COOKIES === "true";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true, // we run behind Netlify/preview proxies, not Vercel
  ...(iframeCookies
    ? {
        useSecureCookies: true,
        cookies: {
          sessionToken: {
            options: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
          },
          csrfToken: {
            options: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
          },
          callbackUrl: {
            options: { sameSite: "none" as const, secure: true, path: "/" },
          },
        },
      }
    : {}),
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { identifier: {}, password: {} },
      async authorize(credentials) {
        const identifier = String(credentials?.identifier ?? "").trim();
        const password = String(credentials?.password ?? "");
        if (!identifier || !password) return null;

        const allowed = await checkRateLimit("login", identifier, 10, 900);
        if (!allowed) return null; // too many attempts — 15 min window

        await connectDb();
        const user = await UserModel.findOne({
          $or: [{ phone: identifier }, { email: identifier.toLowerCase() }],
        }).lean();
        if (!user || user.isBlocked) return null;

        const passwordOk = await bcrypt.compare(password, user.passwordHash);
        if (!passwordOk) return null;

        return { id: String(user._id), name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string") session.user.id = token.uid;
      if (token.role === "admin" || token.role === "customer")
        session.user.role = token.role;
      return session;
    },
  },
});

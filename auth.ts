// Auth.js (NextAuth v5): EMAIL + password login with bcrypt.
// - Login attempts are rate limited through MongoDB (serverless-safe).
// - Sessions carry a "session version"; a password reset bumps it in the
//   database, which invalidates every old session on the next request.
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
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const allowed = await checkRateLimit("login", email, 10, 900);
        if (!allowed) return null; // too many attempts — 15 min window

        await connectDb();
        const user = await UserModel.findOne({ email }).lean();
        if (!user || user.isBlocked) return null;

        const passwordOk = await bcrypt.compare(password, user.passwordHash);
        if (!passwordOk) return null;

        return {
          id: String(user._id),
          name: user.name,
          role: user.role === "admin" ? "admin" : "user",
          sessionVersion: user.sessionVersion ?? 0,
        } as never;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
        token.sv = (user as { sessionVersion?: number }).sessionVersion ?? 0;
        return token;
      }
      // Existing session: die if the password was reset after login.
      if (typeof token.uid === "string") {
        try {
          await connectDb();
          const dbUser = await UserModel.findById(token.uid)
            .select("sessionVersion isBlocked")
            .lean();
          if (!dbUser || dbUser.isBlocked || (dbUser.sessionVersion ?? 0) !== (token.sv ?? 0)) {
            return null; // kills the session cookie → fully logged out
          }
        } catch {
          // DB hiccup: keep the token; role checks still run on every page.
        }
      }
      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string") session.user.id = token.uid;
      if (token.role === "admin" || token.role === "user")
        session.user.role = token.role;
      return session;
    },
  },
});

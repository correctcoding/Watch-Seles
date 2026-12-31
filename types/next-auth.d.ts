// Type augmentation: our sessions carry the user id and role.
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: "admin" | "customer" } & DefaultSession["user"];
  }
  interface User {
    role: "admin" | "customer";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: "admin" | "customer";
  }
}

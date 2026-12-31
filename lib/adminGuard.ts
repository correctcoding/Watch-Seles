// Server-side admin checks. EVERY admin page and action uses these —
// never only middleware. The pure check lives in lib/adminAssert.ts.
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { assertAdmin, NotAdminError, type AdminActor } from "./adminAssert";

export { assertAdmin, NotAdminError };
export type { AdminActor, SessionLike } from "./adminAssert";

/** For admin PAGES — redirects non-admins to the login page. */
export async function requireAdminPage(): Promise<AdminActor> {
  const session = await auth();
  try {
    return assertAdmin(session);
  } catch {
    redirect("/admin/login");
  }
}

/** For admin ACTIONS — throws (the action returns an error result). */
export async function requireAdminAction(): Promise<AdminActor> {
  return assertAdmin(await auth());
}

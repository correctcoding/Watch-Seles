// Pure admin-role check (no framework imports — unit-testable).
export class NotAdminError extends Error {
  constructor() {
    super("Admin access required");
  }
}

export interface SessionLike {
  user?: { id?: string; name?: string | null; role?: string } | null;
}

export interface AdminActor {
  id: string;
  name: string;
}

/** Throws unless the session belongs to a valid admin. */
export function assertAdmin(session: SessionLike | null): AdminActor {
  const user = session?.user;
  if (!user?.id || user.role !== "admin") throw new NotAdminError();
  return { id: user.id, name: user.name ?? "admin" };
}

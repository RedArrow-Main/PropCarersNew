import { prisma } from './prisma';
import { getSession, SessionPayload } from './auth';

/**
 * Returns the session if the logged-in user is an ADMIN, otherwise null.
 * Use this inside admin API routes for server-side authorization.
 */
export async function getAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.role !== 'ADMIN') return null;
  return session;
}

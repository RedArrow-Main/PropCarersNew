import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { AUTH_COOKIE, signSession, verifyToken, SessionPayload } from './jwt';

export { AUTH_COOKIE, signSession, verifyToken };
export type { SessionPayload };

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

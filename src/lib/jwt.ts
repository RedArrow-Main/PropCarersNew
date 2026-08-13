import { SignJWT, jwtVerify } from 'jose';

export const AUTH_COOKIE = 'pc_token';

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'propcarers-dev-secret-change-me-in-production-0123456789abcdef'
);

export type SessionPayload = { userId: string; email: string; role?: string };

export function signSession(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload && typeof payload.userId === 'string') {
      return {
        userId: payload.userId,
        email: (payload.email as string) ?? '',
        role: (payload.role as string) ?? undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

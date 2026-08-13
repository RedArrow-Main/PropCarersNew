import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const AUTH_COOKIE = 'pc_token';

const PUBLIC_PATHS = [
  '/',
  '/register',
  '/forgot-password',
  '/new-password',
  '/verify-email',
  '/submit-issue',
];

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'propcarers-dev-secret-change-me-in-production-0123456789abcdef'
);

async function verify(token?: string): Promise<{ valid: boolean; role?: string }> {
  if (!token) return { valid: false };
  try {
    const { payload } = await jwtVerify(token, secret);
    return { valid: true, role: (payload.role as string) ?? undefined };
  } catch {
    return { valid: false };
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Let API routes and static assets pass through (API handles its own auth)
  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const { valid, role } = await verify(token);

  // ── Admin area ─────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    // The admin login page must always be reachable
    if (pathname === '/admin/login') return NextResponse.next();

    if (!valid) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      return NextResponse.redirect(url);
    }
    if (role !== 'ADMIN') {
      const url = req.nextUrl.clone();
      url.pathname = '/dashboard';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (!valid && !isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  if (valid && (pathname === '/' || pathname === '/register')) {
    const url = req.nextUrl.clone();
    url.pathname = role === 'ADMIN' ? '/admin' : '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};


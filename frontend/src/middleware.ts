import { NextRequest, NextResponse } from 'next/server';

// Lightweight route guard. The tokens live in localStorage (client-only), so this
// middleware only prevents obvious bad states via a mirrored cookie flag; the real
// 401 -> redirect-to-login handling happens in lib/apiClient.ts's response interceptor.
const PUBLIC_PATHS = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const hasSession = request.cookies.get('has_session')?.value === '1';

  if (!isPublic && !hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/patients/:path*',
    '/doctors/:path*',
    '/appointments/:path*',
    '/records/:path*',
    '/lab/:path*',
    '/radiology/:path*',
    '/pharmacy/:path*',
    '/billing/:path*',
    '/users/:path*',
  ],
};

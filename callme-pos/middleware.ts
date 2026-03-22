import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';

const intlMiddleware = createMiddleware(routing);

const publicPaths = ['/login', '/pin'];

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Strip locale prefix for path check
  const pathWithoutLocale = pathname.replace(/^\/(en|ar)/, '') || '/';
  
  // Check auth token
  const token = request.cookies.get('pos_access_token')?.value;
  
  // Redirect to login if not authenticated and not on public path
  const isPublicPath = publicPaths.some(p => pathWithoutLocale.startsWith(p));
  if (!token && !isPublicPath) {
    const loginUrl = new URL(`/${routing.defaultLocale}/login`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to terminal if authenticated and on login page
  if (token && isPublicPath) {
    const terminalUrl = new URL(`/${routing.defaultLocale}`, request.url);
    return NextResponse.redirect(terminalUrl);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};

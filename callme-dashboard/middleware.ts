import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

const publicPages = ['/login'];

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the page is public
  const isPublicPage = publicPages.some((page) => {
    const regex = new RegExp(`^(/(en|ar))?${page}$`);
    return regex.test(pathname);
  });

  // Check for auth token
  const token = request.cookies.get('admin_access_token')?.value;

  // If not authenticated and not on public page, redirect to login
  if (!token && !isPublicPage) {
    const locale = pathname.startsWith('/ar') ? 'ar' : 'en';
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If authenticated and on login page, redirect to dashboard
  if (token && isPublicPage) {
    const locale = pathname.startsWith('/ar') ? 'ar' : 'en';
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};

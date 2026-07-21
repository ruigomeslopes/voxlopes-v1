import createMiddleware from 'next-intl/middleware';
import {routing} from '@/i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Run on every path except API routes, Next internals, the embedded Sanity
  // Studio, the dynamic OG image route, and anything with a file extension
  // (sitemap.xml, robots.txt, static assets…).
  matcher: ['/((?!api|_next|_vercel|studio|og|.*\\..*).*)']
};

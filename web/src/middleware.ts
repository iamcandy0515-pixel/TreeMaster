import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // 1. Protection for Admin Routes
    if (pathname.startsWith('/admin')) {
        // For demonstration/initial setup, we check for a 'treemaster_admin_session' cookie
        // In a real app, this would verify a JWT or session from Supabase/Auth.js
        const isAdmin = request.cookies.get('treemaster_admin_session');
        
        if (!isAdmin && pathname !== '/admin/login') {
            const loginUrl = new URL('/admin/login', request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    // 2. Protection for User Routes (Optional, usually public but depends on onboarding)
    // If we want to force onboarding:
    // const hasUser = request.cookies.get('tree-master-user');
    // if (!hasUser && !pathname.startsWith('/admin') && pathname !== '/') {
    //    return NextResponse.redirect(new URL('/', request.url));
    // }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};

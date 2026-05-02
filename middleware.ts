import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Only check auth routes
  if (pathname !== '/login' && pathname !== '/register') {
    return NextResponse.next();
  }
  
  // Check for better-auth session cookies
  // better-auth uses format: better-auth.session_token or __Secure-better-auth.session_token
  const cookies = request.cookies;
  const hasSessionToken = Array.from(cookies.getAll()).some(cookie => 
    cookie.name.includes('better-auth.session_token') || 
    cookie.name.includes('session_token')
  );
  
  // If user is authenticated and trying to access auth pages, redirect to dashboard
  if (hasSessionToken) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = '/dashboard';
    return NextResponse.redirect(dashboardUrl);
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/register'],
};
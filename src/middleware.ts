// Next.js Middleware for authentication and route protection
import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/creators', // Public creator discovery
]

// Routes that require creator role
const CREATOR_ONLY_ROUTES = [
  '/api/posts',
  '/api/ai/generateTrack',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for non-API routes and public routes
  if (!pathname.startsWith('/api') || isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Extract and verify token
  const authHeader = request.headers.get('Authorization')
  const token = extractTokenFromHeader(authHeader)

  if (!token) {
    return new NextResponse(
      JSON.stringify({ error: 'Unauthorized', message: 'Authentication required' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const payload = verifyToken(token)

  if (!payload) {
    return new NextResponse(
      JSON.stringify({ error: 'Unauthorized', message: 'Invalid or expired token' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    )
  }

  // Check role-based access for creator-only routes
  if (isCreatorOnlyRoute(pathname) && payload.role !== 'CREATOR') {
    return new NextResponse(
      JSON.stringify({ error: 'Forbidden', message: 'Creator access required' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }

  // Attach user info to request headers (for route handlers to access)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-id', payload.userId)
  requestHeaders.set('x-user-email', payload.email)
  requestHeaders.set('x-user-role', payload.role)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route))
}

function isCreatorOnlyRoute(pathname: string): boolean {
  return CREATOR_ONLY_ROUTES.some((route) => pathname.startsWith(route))
}

// Configure which routes use this middleware
export const config = {
  matcher: '/api/:path*',
}

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Public paths that don't require authentication
  const publicPaths = ['/', '/auth/login', '/auth/register']
  const path = request.nextUrl.pathname

  // Check if path is public
  if (publicPaths.includes(path)) {
    return NextResponse.next()
  }

  // For API routes, check Authorization header
  if (path.startsWith('/api/') && !path.startsWith('/api/auth/')) {
    const token = request.headers.get('authorization')
    if (!token || !token.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

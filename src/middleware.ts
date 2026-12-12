import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  VIEWER_READ_ONLY_API_MESSAGE,
  verifySessionToken,
} from '@/lib/session';
import {
  INTEGRITY_ERROR_CODE,
  PLATFORM_SIGNATURE_HEADER,
  getPlatformWatermarkSignature,
  verifyPlatformIntegrity,
} from '@/lib/platform-integrity';

export const config = {
  matcher: ['/api/:path*'],
};

const PUBLIC_EXACT_API_PATHS = new Set<string>([
  '/api/health',
  '/api/version',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/me',
  '/api/auth/google',
  '/api/auth/google/callback',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/portal-handoff',
  '/api/approvals/quick-action',
  '/api/cron/reminders',
  '/api/external/room-schedules',
]);

const PUBLIC_GET_API_PREFIXES = [
  '/api/assets/public/',
  '/api/consumables/public/',
  '/api/storage/public/',
  '/api/storage/rooms/',
];

const MUTATING_METHODS = new Set<string>(['POST', 'PUT', 'PATCH', 'DELETE']);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    return NextResponse.next();
  }

  const integrity = verifyPlatformIntegrity();
  if (!integrity.ok) {
    return NextResponse.json(
      {
        error: 'System integrity verification failed.',
        code: INTEGRITY_ERROR_CODE,
        ref: integrity.code,
      },
      { status: 503 }
    );
  }

  const watermarkSig = getPlatformWatermarkSignature();
  const withPlatformSignature = (res: NextResponse) => {
    res.headers.set(PLATFORM_SIGNATURE_HEADER, watermarkSig);
    return res;
  };

  const rawCookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  // Special public QR issue reporter routes:
  // - POST /api/maintenance/issues
  // - GET/POST /api/maintenance/attachments (status check & evidence upload validated by assetId/assetCode)
  // Allows unauthenticated QR reporters, but still blocks signed-in VIEWER accounts.
  if (
    (pathname === '/api/maintenance/issues' && method === 'POST') ||
    (pathname === '/api/maintenance/attachments' && (method === 'GET' || method === 'POST'))
  ) {
    if (method === 'POST' && rawCookieToken) {
      const session = await verifySessionToken(rawCookieToken);
      if (session?.role === 'VIEWER') {
        return withPlatformSignature(
          NextResponse.json(
            { error: VIEWER_READ_ONLY_API_MESSAGE, code: 'VIEWER_READ_ONLY' },
            { status: 403 }
          )
        );
      }
    }
    return withPlatformSignature(NextResponse.next());
  }

  // Exact public endpoints (auth, health, version, external cron/sync, signed quick-action)
  if (PUBLIC_EXACT_API_PATHS.has(pathname)) {
    return withPlatformSignature(NextResponse.next());
  }

  // Public GET lookup prefixes (QR asset/consumable/storage public info)
  if (method === 'GET' && PUBLIC_GET_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return withPlatformSignature(NextResponse.next());
  }

  // Require valid signed session cookie for all other /api/* requests
  const session = await verifySessionToken(rawCookieToken);
  if (!session) {
    return withPlatformSignature(
      NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบก่อนใช้งาน', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    );
  }

  // CSRF defense for SameSite=None session cookies:
  // Every browser fetch from our app (including inside cross-origin iframes) sends our own Origin header.
  if (MUTATING_METHODS.has(method)) {
    const originHeader = req.headers.get('origin');
    if (originHeader) {
      const expectedHost = (
        req.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
        req.headers.get('host') ||
        req.nextUrl.host
      ).toLowerCase();
      let originHost = '';
      try {
        originHost = new URL(originHeader).host.toLowerCase();
      } catch {
        originHost = '';
      }
      if (!originHost || originHost !== expectedHost) {
        return NextResponse.json(
          { error: 'ไม่อนุญาตให้ส่งคำขอข้ามโดเมน (CSRF Origin Mismatch)', code: 'CSRF_ORIGIN_MISMATCH' },
          { status: 403 }
        );
      }
    }
  }

  // Global server-side VIEWER read-only mutation guard
  if (
    session.role === 'VIEWER' &&
    MUTATING_METHODS.has(method) &&
    pathname !== '/api/auth/heartbeat'
  ) {
    return withPlatformSignature(
      NextResponse.json(
        { error: VIEWER_READ_ONLY_API_MESSAGE, code: 'VIEWER_READ_ONLY' },
        { status: 403 }
      )
    );
  }

  // Strip any spoofed headers from client and inject verified session context
  const requestHeaders = new Headers(req.headers);
  requestHeaders.delete('x-session-user-id');
  requestHeaders.delete('x-session-user-role');
  requestHeaders.set('x-session-user-id', session.uid);
  requestHeaders.set('x-session-user-role', session.role);

  return withPlatformSignature(
    NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  );
}

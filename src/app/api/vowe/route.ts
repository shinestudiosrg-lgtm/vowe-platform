import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'vowe_session';

export async function POST(request: NextRequest) {
  const scriptUrl = process.env.APPS_SCRIPT_URL;
  if (!scriptUrl || scriptUrl.includes('YOUR_DEPLOYMENT_ID')) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'APPS_SCRIPT_URL belum dikonfigurasi. Tambahkan APPS_SCRIPT_URL di file .env.local atau Environment Variables Vercel.',
      },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const action = String(body?.action || '');
    const payload = { ...(body?.payload || {}) };

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE)?.value || '';
    if (sessionToken && !payload.token) {
      payload.token = sessionToken;
    }

    const upstreamRes = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action,
        payload,
        apiSecret: process.env.APPS_SCRIPT_SECRET || '',
      }),
      redirect: 'follow',
      cache: 'no-store',
    });

    const text = await upstreamRes.text();
    let parsed: { ok: boolean; data?: Record<string, unknown>; error?: string };
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Respons backend Google Apps Script tidak valid.' },
        { status: 502 },
      );
    }

    const res = NextResponse.json(parsed, { status: parsed.ok ? 200 : 400 });

    if (parsed.ok && (action === 'login' || action === 'register') && parsed.data?.token) {
      res.cookies.set(SESSION_COOKIE, String(parsed.data.token), {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    if (action === 'logout') {
      res.cookies.delete(SESSION_COOKIE);
    }

    if (!parsed.ok && String(parsed.error || '').startsWith('AUTH_REQUIRED')) {
      res.cookies.delete(SESSION_COOKIE);
    }

    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Gagal menghubungi server.' },
      { status: 500 },
    );
  }
}

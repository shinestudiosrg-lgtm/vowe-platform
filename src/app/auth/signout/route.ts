import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('vowe_session')?.value;
  const scriptUrl = process.env.APPS_SCRIPT_URL;

  if (token && scriptUrl && !scriptUrl.includes('YOUR_DEPLOYMENT_ID')) {
    try {
      await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'logout',
          payload: { token },
          apiSecret: process.env.APPS_SCRIPT_SECRET || '',
        }),
        redirect: 'follow',
      });
    } catch {
      // ignore network error on signout
    }
  }

  const res = NextResponse.redirect(new URL('/login', request.url));
  res.cookies.delete('vowe_session');
  return res;
}

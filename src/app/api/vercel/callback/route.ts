import { type NextRequest, NextResponse } from 'next/server';
import { setVercelTokenCookie } from '@/lib/cookie';

const VERCEL_TOKEN_URL = 'https://api.vercel.com/v2/oauth/access_token';

interface VercelTokenResponse {
  access_token: string;
  token_type: string;
  team_id?: string;
  user_id?: string;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  // Handle OAuth errors from Vercel
  if (error) {
    const errorMsg = searchParams.get('error_description') ?? error;
    console.error('[vercel/callback] OAuth error from Vercel:', errorMsg);
    return NextResponse.redirect(
      new URL(`/editor?error=${encodeURIComponent(errorMsg)}`, appUrl)
    );
  }

  // Validate code is present
  if (!code) {
    return NextResponse.redirect(
      new URL('/editor?error=missing_code', appUrl)
    );
  }

  // Validate environment variables
  const clientId = process.env.VERCEL_CLIENT_ID;
  const clientSecret = process.env.VERCEL_CLIENT_SECRET;
  const redirectUri = process.env.VERCEL_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    console.error('[vercel/callback] Missing OAuth environment variables');
    return NextResponse.redirect(
      new URL('/editor?error=server_configuration', appUrl)
    );
  }

  // Exchange code for access token
  let tokenData: VercelTokenResponse;
  try {
    const tokenResponse = await fetch(VERCEL_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('[vercel/callback] Token exchange failed:', tokenResponse.status, errorText);
      return NextResponse.redirect(
        new URL('/editor?error=token_exchange_failed', appUrl)
      );
    }

    tokenData = await tokenResponse.json() as VercelTokenResponse;
  } catch (err) {
    console.error('[vercel/callback] Network error during token exchange:', err);
    return NextResponse.redirect(
      new URL('/editor?error=network_error', appUrl)
    );
  }

  if (!tokenData.access_token) {
    return NextResponse.redirect(
      new URL('/editor?error=no_access_token', appUrl)
    );
  }

  // Set token as httpOnly cookie and redirect to editor
  const redirectResponse = NextResponse.redirect(
    new URL('/editor?connected=true', appUrl)
  );

  setVercelTokenCookie(redirectResponse, tokenData.access_token);

  return redirectResponse;
}

export const dynamic = 'force-dynamic';

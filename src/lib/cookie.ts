import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';

export const VERCEL_TOKEN_COOKIE = 'vercel_token';
const COOKIE_MAX_AGE = 8 * 60 * 60; // 8 hours in seconds

/**
 * Set the Vercel access token as an httpOnly cookie.
 * Call this from within a Next.js API route response.
 */
export function setVercelTokenCookie(response: NextResponse, token: string): NextResponse {
  const isProduction = process.env.NODE_ENV === 'production';

  response.cookies.set(VERCEL_TOKEN_COOKIE, token, {
    httpOnly: true,           // NOT accessible to JS — security requirement
    sameSite: 'lax',          // Protects against CSRF
    secure: isProduction,     // HTTPS only in production
    maxAge: COOKIE_MAX_AGE,   // 8 hours
    path: '/',
  });

  return response;
}

/**
 * Read the Vercel access token from the httpOnly cookie.
 * For use in server-side API routes only.
 */
export function getVercelToken(request: NextRequest): string | null {
  return request.cookies.get(VERCEL_TOKEN_COOKIE)?.value ?? null;
}

/**
 * Clear the Vercel token cookie (e.g., on disconnect or error).
 */
export function clearVercelTokenCookie(response: NextResponse): NextResponse {
  response.cookies.set(VERCEL_TOKEN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,  // Immediate expiry
    path: '/',
  });
  return response;
}

/**
 * Check if a Vercel token cookie is present (server components only).
 * Does NOT return the token value — only existence check.
 */
export async function hasVercelToken(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.has(VERCEL_TOKEN_COOKIE);
}

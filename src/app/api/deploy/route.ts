import { type NextRequest, NextResponse } from 'next/server';
import { getVercelToken } from '@/lib/cookie';
import { deployToVercel } from '@/lib/vercel-api';

export async function POST(request: NextRequest) {
  // ── Auth check ─────────────────────────────────────────────────────────────
  const token = getVercelToken(request);
  if (!token) {
    return NextResponse.json(
      { error: 'Not authenticated. Connect your Vercel account first.' },
      { status: 401 }
    );
  }

  // ── Parse request ──────────────────────────────────────────────────────────
  let body: { html?: string; projectName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.html || body.html.trim().length === 0) {
    return NextResponse.json({ error: 'Missing or empty HTML in request body' }, { status: 400 });
  }

  // Basic validation that it looks like HTML
  if (!body.html.toLowerCase().includes('<!doctype html>') && !body.html.toLowerCase().includes('<html')) {
    return NextResponse.json({ error: 'Body does not appear to be valid HTML' }, { status: 400 });
  }

  // ── Deploy ─────────────────────────────────────────────────────────────────
  try {
    const deployment = await deployToVercel({
      token,
      html: body.html,
      projectName: body.projectName ?? 'wbe-site',
    });

    return NextResponse.json({
      deploymentUrl: deployment.url,
      inspectorUrl: deployment.inspectorUrl,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[/api/deploy] Error:', message);

    if (message.includes('token') || message.includes('authentication') || message.includes('401')) {
      return NextResponse.json(
        { error: 'Vercel token expired. Reconnect your account.' },
        { status: 401 }
      );
    }

    return NextResponse.json({ error: `Deploy failed: ${message}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

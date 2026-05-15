import { type NextRequest, NextResponse } from 'next/server';
import { classify } from '@/engine/classify';
import { buildCssRoot, getFontUrl, MODE_FONT_PAIRINGS } from '@/engine/modes';
import { selectSlots } from '@/engine/slots';
import { generateWebsite } from '@/engine/prompts';
import { assemble } from '@/engine/assemble';
import { generateSeoFiles } from '@/engine/seo-files';
import { generateOgImageSvg, injectOgImage } from '@/engine/og-image';
import { checkRateLimit } from '@/lib/rate-limit';
import { generateId } from '@/lib/generate-id';
import type { InputBundle, DesignSpec } from '@/engine/types';

export async function POST(request: NextRequest) {
  // ── Rate limiting ──────────────────────────────────────────────────────────
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';

  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again later.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.floor(rateLimit.resetAt / 1000)),
          'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  // ── Parse request ──────────────────────────────────────────────────────────
  let body: { inputBundle?: InputBundle };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.inputBundle) {
    return NextResponse.json({ error: 'Missing inputBundle in request body' }, { status: 400 });
  }

  const rawBundle = body.inputBundle;

  // ── Validate minimum inputs ────────────────────────────────────────────────
  const hasAnyInput = Object.values(rawBundle.rawInputs ?? {}).some(v =>
    v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)
  );

  if (!hasAnyInput) {
    return NextResponse.json({ error: 'At least one input is required' }, { status: 400 });
  }

  // ── Run generation pipeline ────────────────────────────────────────────────
  try {
    // Step 1: Classify (if not already done client-side)
    const bundle: InputBundle = rawBundle.signals?.length > 0
      ? rawBundle
      : classify(rawBundle.rawInputs ?? {});

    // Step 2: Build design spec
    const cssRoot = buildCssRoot(bundle.styleMode, bundle.resolvedBrand);
    const fontPairing = {
      ...MODE_FONT_PAIRINGS[bundle.styleMode],
      googleFontsUrl: getFontUrl(bundle.styleMode, bundle.resolvedBrand),
    };
    const slots = selectSlots(bundle.styleMode, bundle);

    const spec: DesignSpec = {
      mode: bundle.styleMode,
      slots,
      cssRoot,
      fontPairing,
      inputBundle: bundle,
    };

    // Step 3: Generate HTML via Claude
    const rawHtml = await generateWebsite(bundle, spec);

    // Step 4: Post-process (SEO, i18n, analytics, minification, etc.)
    const ogImageSvg = generateOgImageSvg(spec);
    let finalHtml = assemble(rawHtml, spec);

    // Inject a placeholder og:image using data URL (upload to Blob for production)
    // Callers can replace this by uploading ogImageSvg to Vercel Blob
    const ogDataUrl = `data:image/svg+xml;base64,${Buffer.from(ogImageSvg).toString('base64')}`;
    finalHtml = injectOgImage(finalHtml, ogDataUrl);

    // Step 5: Generate SEO companion files
    const seoFiles = generateSeoFiles(spec);

    const generationId = generateId('gen');

    return NextResponse.json(
      { html: finalHtml, designSpec: spec, generationId, seoFiles, ogImageSvg },
      {
        status: 200,
        headers: {
          'X-RateLimit-Remaining': String(rateLimit.remaining),
          'X-Generation-Id': generationId,
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[/api/generate] Error:', message);

    if (message.includes('API key') || message.includes('authentication')) {
      return NextResponse.json({ error: 'AI service configuration error' }, { status: 500 });
    }
    if (message.includes('overloaded') || message.includes('rate limit')) {
      return NextResponse.json({ error: 'AI service temporarily busy. Retry in 30 seconds.' }, { status: 503 });
    }

    return NextResponse.json({ error: `Generation failed: ${message}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

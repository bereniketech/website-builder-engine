import { type NextRequest, NextResponse } from 'next/server';
import { classify } from '@/engine/classify';
import { buildCssRoot, getFontUrl, MODE_FONT_PAIRINGS } from '@/engine/modes';
import { selectSlots } from '@/engine/slots';
import { generateWebsite } from '@/engine/prompts';
import { assemble } from '@/engine/assemble';
import { generatePageBundle } from '@/engine/multipage';
import { generateSeoFiles } from '@/engine/seo-files';
import { checkRateLimit } from '@/lib/rate-limit';
import { generateId } from '@/lib/generate-id';
import type { InputBundle, DesignSpec } from '@/engine/types';

/**
 * POST /api/generate/multipage
 *
 * Generates a 4-page site bundle: index.html, about.html, services.html, contact.html.
 * All pages share the same CSS variables, nav, and footer from the index page.
 *
 * Cost: 4 × Claude API calls (index + 3 sub-pages, parallel).
 *
 * Returns: { pages: Record<string, string>, seoFiles, generationId }
 */
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';

  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again later.' },
      { status: 429 },
    );
  }

  let body: { inputBundle?: InputBundle };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.inputBundle) {
    return NextResponse.json({ error: 'Missing inputBundle' }, { status: 400 });
  }

  const rawBundle = body.inputBundle;

  try {
    const bundle: InputBundle = rawBundle.signals?.length > 0
      ? rawBundle
      : classify(rawBundle.rawInputs ?? {});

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

    // Generate the index page first
    const rawIndexHtml = await generateWebsite(bundle, spec);
    const indexHtml = assemble(rawIndexHtml, spec);

    // Generate remaining pages in parallel (shares nav/footer/CSS from index)
    const bundle_ = await generatePageBundle(indexHtml, bundle, spec);

    // Generate SEO files (single sitemap for all pages)
    const seoFiles = generateSeoFiles(spec, [
      { path: '/',         changefreq: 'weekly',  priority: 1.0 },
      { path: '/about',    changefreq: 'monthly', priority: 0.8 },
      { path: '/services', changefreq: 'weekly',  priority: 0.9 },
      { path: '/contact',  changefreq: 'monthly', priority: 0.7 },
    ]);

    const generationId = generateId('mpg');

    return NextResponse.json(
      {
        pages: bundle_.pages,
        generatedAt: bundle_.generatedAt,
        seoFiles,
        generationId,
        pageCount: Object.keys(bundle_.pages).length,
      },
      {
        status: 200,
        headers: {
          'X-RateLimit-Remaining': String(rateLimit.remaining),
          'X-Generation-Id': generationId,
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[/api/generate/multipage] Error:', message);
    return NextResponse.json({ error: `Multi-page generation failed: ${message}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

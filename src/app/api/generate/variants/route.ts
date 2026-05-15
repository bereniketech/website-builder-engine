import { type NextRequest, NextResponse } from 'next/server';
import { classify } from '@/engine/classify';
import { generateWebsiteVariants } from '@/engine/prompts';
import { checkRateLimit } from '@/lib/rate-limit';
import { generateId } from '@/lib/generate-id';
import type { InputBundle } from '@/engine/types';

/**
 * POST /api/generate/variants
 *
 * Generates 3 design variants (standard, cinematic, neo-brutalist) for the
 * same InputBundle in parallel. Useful for an A/B preview UI where the user
 * picks their preferred style before deploying.
 *
 * Cost: 3 × Claude API calls (parallel).
 *
 * Returns: { variants: Array<{ mode, html, designSpec }>, generationId }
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

    const variants = await generateWebsiteVariants(bundle);
    const generationId = generateId('var');

    return NextResponse.json(
      { variants, generationId },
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
    console.error('[/api/generate/variants] Error:', message);
    return NextResponse.json({ error: `Variant generation failed: ${message}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

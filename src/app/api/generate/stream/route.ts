import { type NextRequest } from 'next/server';
import { classify } from '@/engine/classify';
import { buildCssRoot, getFontUrl, MODE_FONT_PAIRINGS } from '@/engine/modes';
import { selectSlots } from '@/engine/slots';
import { generateWebsiteStream } from '@/engine/prompts';
import { checkRateLimit } from '@/lib/rate-limit';
import type { InputBundle, DesignSpec } from '@/engine/types';

/**
 * POST /api/generate/stream
 *
 * Streaming variant of /api/generate.
 * Returns a text/html stream — each chunk is a piece of the generated HTML.
 * The client can render the page progressively as it arrives.
 *
 * The final assembled/post-processed HTML is NOT streamed — only the raw
 * Claude output is streamed. Callers should pass the complete HTML through
 * the assemble() post-processor before deploying.
 */
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';

  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } },
    );
  }

  let body: { inputBundle?: InputBundle };
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON body' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }

  if (!body.inputBundle) {
    return new Response(
      JSON.stringify({ error: 'Missing inputBundle' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const rawBundle = body.inputBundle;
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

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        await generateWebsiteStream(bundle, spec, (chunk: string) => {
          controller.enqueue(encoder.encode(chunk));
        });
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        controller.error(new Error(message));
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'X-RateLimit-Remaining': String(rateLimit.remaining),
      'Cache-Control': 'no-cache',
    },
  });
}

export const dynamic = 'force-dynamic';

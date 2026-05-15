import Anthropic from '@anthropic-ai/sdk';
import type { InputBundle, DesignSpec, StyleMode } from '@/engine/types';
import { getBusinessDefaults } from '@/engine/classify';
import { buildCssRoot, getFontUrl, MODE_FONT_PAIRINGS } from '@/engine/modes';
import { selectSlots } from '@/engine/slots';
import { assemble } from '@/engine/assemble';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ─── Static System Prompt (cached) ───────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert web designer and developer. Your task is to generate a complete, production-ready HTML website as a single file.

REQUIREMENTS:
- Output ONLY valid HTML — no markdown, no explanation, no code fences
- The HTML must be complete: starts with <!DOCTYPE html>, includes <head> with meta tags, ends with </html>
- Always include: WhatsApp floating button, LocalBusiness JSON-LD in <head>
- Always include inline edit data attributes: data-wbe-text on all text elements, data-wbe-color="--var-name" on color swatches, data-wbe-image on all img elements
- Include the inline edit script (provided in style template) — do NOT remove it
- Section order is FIXED: nav → hero → services → stats → testimonials → booking → faq → footer
- Use PAS (Problem-Agitate-Solution) copywriting framework for all sections
- Make the site visually complete — not a template or placeholder
- Use the exact CSS :root block provided — do not change variable names
- Embed GSAP via CDN script tags (provided) — do not use npm imports
- All text must be realistic business content, not "Lorem Ipsum"

QUALITY STANDARDS:
- Mobile-first responsive (min-width breakpoints for md: 768px, lg: 1024px)
- Semantic HTML5 elements
- Accessible: proper heading hierarchy, alt text on images, ARIA labels on buttons
- SEO: unique <title> (≤65 chars), meta description (≤155 chars), og:title, og:description, og:image, og:locale, og:image:width (1200), og:image:height (630)
- Twitter cards: twitter:card="summary_large_image", twitter:title, twitter:description, twitter:image
- Schema: LocalBusiness JSON-LD in <head> AND a FAQPage JSON-LD block in <head> (3 Q&A pairs from the FAQ section)
- SpeakableSpecification: include a WebPage JSON-LD block with speakable CSS selectors pointing to .faq-q and .faq-a
- Voice answers: each FAQ answer must be ≤29 words for voice-search compatibility
- Performance: no blocking scripts in <head>, defer non-critical JS`;

// ─── Style Mode Templates (cached per mode) ───────────────────────────────────

const STYLE_TEMPLATES: Record<string, string> = {
  standard: `STYLE MODE: Standard
This mode is clean, professional, and uses subtle animations.
Design language: white backgrounds, blue accents, generous whitespace, card-based layouts.
Animations: GSAP ScrollTrigger for fade-up reveals only. Maximum 1 GSAP module (hero slot).
Typography: Inter throughout — clean sans-serif.
Components: rounded corners (--radius: 8px), soft shadows, blue CTA buttons.
The grain overlay and ambient orbs sections are NOT included in this mode.
FAQ section required: include a <section id="faq"> with 3 questions using class="faq-q" on question divs and class="faq-a" on answer divs. Each answer must be ≤29 words.`,

  cinematic: `STYLE MODE: Cinematic
This mode is dark, dramatic, editorial, and luxury. Think high-end agency or fashion brand.
Design language: near-black backgrounds, gold accents, serif headings, cinematic spacing.
Required elements:
  - Grain overlay: <canvas id="grain"></canvas> fixed positioned, pointer-events:none, mix-blend-mode:overlay
  - Ambient orbs: <div class="orbs"> with 2 radial gradient blobs, position:fixed, z-index:-1
  - Letter-split headlines using SplitType.js
  - Magnetic buttons (class="btn-magnetic") on all primary CTAs
Animations: 3 GSAP modules active — hero slot + body slot + ambient slot.
Typography: Playfair Display for headings (serif), Inter for body.
FAQ section required: include a <section id="faq"> with 3 questions using class="faq-q" on question divs and class="faq-a" on answer divs. Each answer must be ≤29 words.`,

  'neo-brutalist': `STYLE MODE: Neo-Brutalist
This mode is raw, bold, newsprint-aesthetic, zero GSAP.
Design language: off-white (#f5f0e8) background, black borders, red accents, monospace typography.
Required elements:
  - Heavy borders on ALL cards, sections, and buttons (var(--border): 3px solid #000)
  - Box shadows offset (var(--shadow): 6px 6px 0px #000) on interactive elements
  - Zero border-radius (--radius: 0px)
  - Horizontal rules between sections
  - ALL CAPS section headers
  - Newsprint column layout (2-column grid for services section)
NO GSAP. CSS transitions only (transform: translateY(-2px) on hover).
Typography: Space Grotesk throughout — feels like a typewriter.
FAQ section required: include a <section id="faq"> with 3 questions using class="faq-q" on question divs and class="faq-a" on answer divs. Each answer must be ≤29 words.`,
};

// ─── Prompt Builder ───────────────────────────────────────────────────────────

function buildUserPrompt(bundle: InputBundle, spec: DesignSpec): string {
  const defaults = getBusinessDefaults(bundle.businessContext.type);
  const businessName = bundle.businessContext.name ?? defaults.headline.split(' ')[0] + ' Co.';
  const slots = spec.slots;
  const i18n = bundle.i18n;
  const isRtl = i18n.direction === 'rtl';

  return `Generate a complete website for:

BUSINESS:
- Name: ${businessName}
- Type: ${bundle.businessContext.type}
- Description: ${bundle.businessContext.description ?? defaults.headline}

LANGUAGE & LOCALE:
- Language: ${i18n.language} (BCP 47 locale: ${i18n.locale})
- Text direction: ${i18n.direction.toUpperCase()}
- All visible content MUST be written in ${i18n.language === 'en' ? 'English' : `the "${i18n.language}" language (locale: ${i18n.locale})`}
- Set <html lang="${i18n.language}"${isRtl ? ` dir="rtl"` : ''}> on the root element
- og:locale must be "${i18n.ogLocale}"
- inLanguage in all JSON-LD schemas must be "${i18n.language}"${isRtl ? `
- RTL LAYOUT REQUIRED: use direction:rtl on body, text-align:right on text elements, flex-direction:row-reverse on horizontal flex containers, margin-inline-start/end instead of margin-left/right, logical CSS properties throughout` : ''}${i18n.scriptFont ? `
- Script font: "${i18n.scriptFont}" is included in the Google Fonts URL below — use it as the primary font for all text` : ''}

STYLE:
- Mode: ${spec.mode}
- CSS :root (use EXACTLY these variables):
${spec.cssRoot}

FONTS:
- Heading: ${i18n.scriptFont ? `${i18n.scriptFont}, ` : ''}${spec.fontPairing.heading}
- Body: ${i18n.scriptFont ? `${i18n.scriptFont}, ` : ''}${spec.fontPairing.body}
- Google Fonts URL: ${spec.fontPairing.googleFontsUrl}

${slots ? `ANIMATION SLOTS:
- Hero: ${slots.hero}
- Body: ${slots.body}
- Ambient: ${slots.ambient}
- Micro: magnetic-buttons, spotlight-border, odometer-stats (on stats numbers)` : 'ANIMATIONS: CSS-only (no GSAP)'}

COPY (PAS Framework):
- Problem: ${defaults.problem}
- Agitate: ${defaults.agitate}
- Solution: ${defaults.solution}
- Services: ${defaults.services.join(', ')}
- CTA: ${defaults.cta}

REQUIRED SECTIONS (in this order):
1. nav — sticky, logo left, nav links right, CTA button
2. hero — full viewport, headline, subheadline, CTA button, background treatment
3. services — 4 service cards with icons, names, short descriptions
4. stats — 3 impressive numbers (e.g. "500+ Clients", "98% Satisfaction", "10 Years")
5. testimonials — 3 testimonials with names, roles, and quotes
6. booking — simple CTA section with headline, description, and contact form (name, email, message, submit)
7. faq — 3 Q&A pairs; questions use class="faq-q", answers use class="faq-a"; answers ≤29 words each
8. footer — logo, links, WhatsApp button (fixed bottom-right), copyright

JSON-LD (include ALL THREE blocks in <head>):

Block 1 — LocalBusiness:
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "${businessName}",
  "description": "${defaults.solution}",
  "@id": "https://${businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com",
  "url": "https://${businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com",
  "inLanguage": "en"
}

Block 2 — FAQPage (use your 3 FAQ questions and answers from the faq section):
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "[Question 1 text]", "acceptedAnswer": { "@type": "Answer", "text": "[Answer 1 text]" } },
    { "@type": "Question", "name": "[Question 2 text]", "acceptedAnswer": { "@type": "Answer", "text": "[Answer 2 text]" } },
    { "@type": "Question", "name": "[Question 3 text]", "acceptedAnswer": { "@type": "Answer", "text": "[Answer 3 text]" } }
  ]
}

Block 3 — WebPage with SpeakableSpecification:
{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "${businessName}",
  "speakable": {
    "@type": "SpeakableSpecification",
    "cssSelector": [".faq-q", ".faq-a"]
  },
  "url": "https://${businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com"
}

WhatsApp button (fixed bottom-right):
<a href="https://wa.me/1234567890" class="whatsapp-btn" data-wbe-text aria-label="Chat on WhatsApp">
  <svg><!-- WhatsApp icon --></svg>
</a>

OUTPUT: Return only the complete HTML file. Start with <!DOCTYPE html>.`;
}

// ─── HTML Cleanup ─────────────────────────────────────────────────────────────

function stripCodeFences(text: string): string {
  let html = text.trim();
  if (html.startsWith('```html')) html = html.slice(7);
  if (html.startsWith('```')) html = html.slice(3);
  if (html.endsWith('```')) html = html.slice(0, -3);
  return html.trim();
}

// ─── Main Generation Function ─────────────────────────────────────────────────

/**
 * Generate a complete website HTML using Claude claude-sonnet-4-6 with prompt caching.
 * The system prompt and style template are cached (ephemeral) to reduce cost + latency.
 */
export async function generateWebsite(bundle: InputBundle, spec: DesignSpec): Promise<string> {
  const styleTemplate = STYLE_TEMPLATES[spec.mode];

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 16000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: SYSTEM_PROMPT,
            cache_control: { type: 'ephemeral' },
          },
          {
            type: 'text',
            text: styleTemplate,
            cache_control: { type: 'ephemeral' },
          },
          {
            type: 'text',
            text: buildUserPrompt(bundle, spec),
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find(c => c.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content');
  }

  return stripCodeFences(textBlock.text);
}

// ─── Streaming Generation ─────────────────────────────────────────────────────

/**
 * Streaming variant of generateWebsite.
 * Calls onChunk for each text delta as Claude streams it.
 * Returns the complete HTML string when done.
 *
 * Usage (Next.js Route Handler with ReadableStream):
 * ```ts
 * const stream = new ReadableStream({ start(ctrl) {
 *   generateWebsiteStream(bundle, spec, chunk => ctrl.enqueue(chunk))
 *     .then(() => ctrl.close());
 * }});
 * return new Response(stream, { headers: { 'Content-Type': 'text/html' } });
 * ```
 */
export async function generateWebsiteStream(
  bundle: InputBundle,
  spec: DesignSpec,
  onChunk: (chunk: string) => void,
): Promise<string> {
  const styleTemplate = STYLE_TEMPLATES[spec.mode];
  let fullText = '';

  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 16000,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: styleTemplate, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: buildUserPrompt(bundle, spec) },
        ],
      },
    ],
  });

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      const chunk = event.delta.text;
      fullText += chunk;
      onChunk(chunk);
    }
  }

  return stripCodeFences(fullText);
}

// ─── Variant Generation ───────────────────────────────────────────────────────

export interface WebsiteVariant {
  mode: StyleMode;
  html: string;
  designSpec: DesignSpec;
}

/**
 * Generate 3 design variants (standard, cinematic, neo-brutalist) for the same
 * InputBundle in parallel. Returns all three assembled and ready to preview.
 *
 * Cost: 3 × Claude API calls. Use for A/B preview UI.
 */
export async function generateWebsiteVariants(
  bundle: InputBundle,
): Promise<WebsiteVariant[]> {
  const modes: StyleMode[] = ['standard', 'cinematic', 'neo-brutalist'];

  const variants = await Promise.all(
    modes.map(async (mode): Promise<WebsiteVariant> => {
      const variantBundle = { ...bundle, styleMode: mode };

      const cssRoot = buildCssRoot(mode, bundle.resolvedBrand);
      const fontPairing = {
        ...MODE_FONT_PAIRINGS[mode],
        googleFontsUrl: getFontUrl(mode, bundle.resolvedBrand),
      };
      const slots = selectSlots(mode, variantBundle);

      const designSpec: DesignSpec = {
        mode,
        slots,
        cssRoot,
        fontPairing,
        inputBundle: variantBundle,
      };

      const rawHtml = await generateWebsite(variantBundle, designSpec);
      const finalHtml = assemble(rawHtml, designSpec);

      return { mode, html: finalHtml, designSpec };
    }),
  );

  return variants;
}

import Anthropic from '@anthropic-ai/sdk';
import type { InputBundle, DesignSpec } from '@/engine/types';
import { assemble } from '@/engine/assemble';

// ─── Multi-Page Bundle Generator ──────────────────────────────────────────────
// Generates a 4-page site bundle (index, about, services, contact) that shares
// the same CSS variables, nav structure, and footer across all pages.

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface PageBundle {
  /** Filename → full HTML content */
  pages: Record<string, string>;
  /** Generation timestamps for cache busting */
  generatedAt: string;
}

/** Per-page generation spec */
interface PageSpec {
  filename: string;
  title: string;
  description: string;
  sections: string;
}

const PAGE_SPECS: PageSpec[] = [
  {
    filename: 'about.html',
    title: 'About Us',
    description: 'Company story, mission, values, and team',
    sections: `
1. hero — Page title "About Us", short tagline
2. story — Company founding story, mission statement (2–3 paragraphs)
3. values — 3–4 core values with icons and descriptions
4. team — 3–4 team member cards (name, role, short bio)
5. cta — Link back to main site / contact page`,
  },
  {
    filename: 'services.html',
    title: 'Our Services',
    description: 'Detailed breakdown of all services offered',
    sections: `
1. hero — "Our Services" headline, overview paragraph
2. services-grid — 6 service cards with icon, title, description (100 words each)
3. process — 4-step "How We Work" section with numbered steps
4. pricing — 3 pricing tiers (Starter, Professional, Enterprise) — no hard prices, just feature lists
5. cta — Book a consultation CTA`,
  },
  {
    filename: 'contact.html',
    title: 'Contact Us',
    description: 'Contact form, phone, email, address, and map placeholder',
    sections: `
1. hero — "Get In Touch" headline
2. contact-split — Left: contact form (name, email, phone, message, submit); Right: address, phone, email, hours
3. map-placeholder — Div with Google Maps placeholder text and directions link
4. faq — 3 quick contact FAQs (response time, service areas, consultation cost)`,
  },
];

/**
 * Extract shared structural elements from the index page HTML.
 * Returns the CSS root block, nav HTML, and footer HTML.
 */
function extractSharedElements(indexHtml: string): {
  cssRootBlock: string;
  navHtml: string;
  footerHtml: string;
  fontLink: string;
} {
  // Extract CSS :root block
  const cssMatch = indexHtml.match(/:root\s*\{[^}]+\}/);
  const cssRootBlock = cssMatch ? cssMatch[0] : ':root { --primary: #3b82f6; }';

  // Extract <nav> element
  const navMatch = indexHtml.match(/<nav[\s\S]*?<\/nav>/i);
  const navHtml = navMatch ? navMatch[0] : '<nav></nav>';

  // Extract <footer> element
  const footerMatch = indexHtml.match(/<footer[\s\S]*?<\/footer>/i);
  const footerHtml = footerMatch ? footerMatch[0] : '<footer></footer>';

  // Extract Google Fonts link
  const fontMatch = indexHtml.match(/<link[^>]*fonts\.googleapis\.com[^>]*>/i);
  const fontLink = fontMatch ? fontMatch[0] : '';

  return { cssRootBlock, navHtml, footerHtml, fontLink };
}

/** Build the system prompt for sub-page generation */
function buildSubPageSystemPrompt(): string {
  return `You are an expert web designer. Generate a complete HTML page that is part of a multi-page website.
REQUIREMENTS:
- Output ONLY valid HTML — no markdown, no explanation, no code fences
- The HTML must be complete: starts with <!DOCTYPE html>, includes <head> with all meta tags, ends with </html>
- Use EXACTLY the CSS :root variables provided — do not redefine them
- Use EXACTLY the nav and footer HTML provided — do not modify them
- All visible text content must be realistic — no "Lorem Ipsum"
- Mobile-first responsive layout
- Semantic HTML5 elements with proper heading hierarchy
- Include data-wbe-text on all text elements for inline editing`;
}

/** Build the user prompt for a single sub-page */
function buildSubPagePrompt(
  pageSpec: PageSpec,
  bundle: InputBundle,
  spec: DesignSpec,
  shared: ReturnType<typeof extractSharedElements>,
): string {
  const businessName = bundle.businessContext.name ?? 'Business';
  const businessType = bundle.businessContext.type ?? 'business';
  const language = bundle.i18n?.language ?? 'en';
  const locale = bundle.i18n?.locale ?? 'en-US';
  const ogLocale = bundle.i18n?.ogLocale ?? 'en_US';
  const direction = bundle.i18n?.direction ?? 'ltr';
  const slug = businessName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const siteUrl = `https://www.${slug}.com`;

  return `Generate the "${pageSpec.title}" page for ${businessName} (${businessType}).

LANGUAGE: ${language} (BCP 47: ${locale})${direction === 'rtl' ? '\nDIRECTION: rtl — use direction:rtl on body' : ''}

PAGE META:
- <title>${pageSpec.title} | ${businessName}</title>
- <meta name="description" content="${pageSpec.description} for ${businessName}." />
- og:title: "${pageSpec.title} | ${businessName}"
- og:locale: "${ogLocale}"

STYLE MODE: ${spec.mode}

CSS VARIABLES (use exactly):
<style>
${shared.cssRootBlock}
</style>

GOOGLE FONTS LINK (use exactly):
${shared.fontLink}

NAV (use exactly — do NOT modify):
${shared.navHtml}

FOOTER (use exactly — do NOT modify):
${shared.footerHtml}

REQUIRED SECTIONS:${pageSpec.sections}

JSON-LD: Include a WebPage schema in <head>:
{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "${pageSpec.title} | ${businessName}",
  "url": "${siteUrl}/${pageSpec.filename.replace('.html', '')}",
  "inLanguage": "${language}",
  "isPartOf": { "@type": "WebSite", "url": "${siteUrl}" }
}

OUTPUT: Return only the complete HTML file. Start with <!DOCTYPE html>.`;
}

/**
 * Generate a 4-page site bundle. The index page must already be generated.
 * Returns a map of filename → final HTML for all pages including index.
 *
 * @param indexHtml - The already-generated and assembled index page HTML
 * @param bundle    - The input bundle used for the index page
 * @param spec      - The design spec used for the index page
 * @param onProgress - Optional callback called after each page is generated
 */
export async function generatePageBundle(
  indexHtml: string,
  bundle: InputBundle,
  spec: DesignSpec,
  onProgress?: (filename: string) => void,
): Promise<PageBundle> {
  const shared = extractSharedElements(indexHtml);
  const systemPrompt = buildSubPageSystemPrompt();

  const results: Record<string, string> = {
    'index.html': indexHtml,
  };

  // Generate all sub-pages in parallel
  await Promise.all(
    PAGE_SPECS.map(async (pageSpec) => {
      const userPrompt = buildSubPagePrompt(pageSpec, bundle, spec, shared);

      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 12000,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } },
              { type: 'text', text: userPrompt },
            ],
          },
        ],
      });

      const textBlock = response.content.find(c => c.type === 'text');
      if (!textBlock || textBlock.type !== 'text') {
        throw new Error(`Claude returned no text for ${pageSpec.filename}`);
      }

      let rawHtml = textBlock.text.trim();
      if (rawHtml.startsWith('```html')) rawHtml = rawHtml.slice(7);
      if (rawHtml.startsWith('```')) rawHtml = rawHtml.slice(3);
      if (rawHtml.endsWith('```')) rawHtml = rawHtml.slice(0, -3);

      const finalHtml = assemble(rawHtml.trim(), spec);
      results[pageSpec.filename] = finalHtml;

      if (onProgress) onProgress(pageSpec.filename);
    }),
  );

  return {
    pages: results,
    generatedAt: new Date().toISOString(),
  };
}

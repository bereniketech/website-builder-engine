import type { DesignSpec, AnalyticsConfig } from '@/engine/types';
import { getGsapScriptTags, buildGsapInitCode } from '@/engine/slots';
import { RTL_CSS } from '@/engine/i18n';

// ─── Inline Edit Script ───────────────────────────────────────────────────────

const INLINE_EDIT_SCRIPT = `
<script id="wbe-edit">
(function() {
  var editMode = false;
  var activeEl = null;

  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'WBE_TOGGLE_EDIT') return;
    editMode = !editMode;
    document.body.classList.toggle('wbe-edit-mode', editMode);
    if (!editMode && activeEl) {
      activeEl.contentEditable = 'false';
      activeEl = null;
    }
  });

  // Text editing
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-text]') : null;
    if (!el) return;
    e.preventDefault();
    if (activeEl && activeEl !== el) activeEl.contentEditable = 'false';
    el.contentEditable = 'true';
    el.focus();
    activeEl = el;
    window.parent.postMessage({ type: 'WBE_TEXT_SELECTED', tag: el.tagName }, '*');
  });

  // Color editing — updates CSS :root vars
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-color]') : null;
    if (!el) return;
    e.preventDefault();
    var varName = el.getAttribute('data-wbe-color');
    var currentVal = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    var picker = document.createElement('input');
    picker.type = 'color';
    picker.value = currentVal || '#000000';
    picker.style.position = 'fixed';
    picker.style.opacity = '0';
    picker.style.pointerEvents = 'none';
    document.body.appendChild(picker);
    picker.addEventListener('input', function() {
      document.documentElement.style.setProperty(varName, picker.value);
      window.parent.postMessage({ type: 'WBE_COLOR_CHANGED', var: varName, value: picker.value }, '*');
    });
    picker.click();
    setTimeout(function() { picker.remove(); }, 100);
  });

  // Image editing — notify parent to open upload dialog
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest ? e.target.closest('[data-wbe-image]') : null;
    if (!el) return;
    e.preventDefault();
    window.parent.postMessage({ type: 'WBE_IMAGE_CLICK', currentSrc: el.src || el.style.backgroundImage }, '*');
  });

  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'WBE_IMAGE_REPLACE') return;
    var el = document.querySelector('[data-wbe-image-pending]');
    if (el) {
      el.src = e.data.url;
      el.removeAttribute('data-wbe-image-pending');
    }
  });
})();
</script>
<style id="wbe-edit-styles">
body.wbe-edit-mode [data-wbe-text]:hover,
body.wbe-edit-mode [data-wbe-color]:hover,
body.wbe-edit-mode [data-wbe-image]:hover {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
  cursor: pointer;
}
body.wbe-edit-mode [contenteditable="true"] {
  outline: 2px solid #10b981;
  outline-offset: 2px;
}
</style>`;

// ─── Required Element Checks ──────────────────────────────────────────────────

const WHATSAPP_FALLBACK = `
<a href="https://wa.me/1234567890" class="whatsapp-btn" data-wbe-text aria-label="Chat on WhatsApp" style="position:fixed;bottom:24px;right:24px;background:#25d366;color:white;border-radius:50%;width:56px;height:56px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.2);z-index:9999;text-decoration:none;">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
</a>`;

// ─── SEO & Performance Post-Processors ───────────────────────────────────────

/**
 * Enforce <title> length ≤65 chars. Preserves "| Brand" suffix if present.
 * Prevents Google truncation that hides the brand name in SERPs.
 */
function enforceTitleLength(html: string): string {
  return html.replace(/<title>([^<]+)<\/title>/i, (_match: string, text: string) => {
    if (text.length <= 65) return _match;
    const pipeIdx = text.lastIndexOf(' | ');
    if (pipeIdx > 0) {
      const suffix = text.slice(pipeIdx);
      const maxBody = 65 - suffix.length;
      const trimmed = text.slice(0, maxBody).trimEnd();
      return `<title>${trimmed}${suffix}</title>`;
    }
    return `<title>${text.slice(0, 62).trimEnd()}...</title>`;
  });
}

/**
 * Convert render-blocking Google Fonts <link rel="stylesheet"> to async preload
 * pattern. Adds display=swap if missing. Deduplicates multiple matches.
 */
function makeGoogleFontsAsync(html: string): string {
  const seen = new Set<string>();
  return html.replace(
    /<link[^>]+href="(https:\/\/fonts\.googleapis\.com\/css[^"]*)"[^>]*\/?>/gi,
    (_match: string, fontsUrl: string) => {
      if (seen.has(fontsUrl)) return '';
      seen.add(fontsUrl);
      const url = fontsUrl.includes('display=') ? fontsUrl : `${fontsUrl}&display=swap`;
      return [
        '<link rel="preconnect" href="https://fonts.googleapis.com" />',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
        `<link rel="preload" href="${url}" as="style" onload="this.onload=null;this.rel='stylesheet'" />`,
        `<noscript><link rel="stylesheet" href="${url}" /></noscript>`,
      ].join('\n  ');
    },
  );
}

/**
 * If FAQPage JSON-LD is missing, extract Q&A pairs from .faq-q/.faq-a
 * elements in the HTML and inject a FAQPage schema block into <head>.
 * Guards against Claude omitting the FAQPage block despite being instructed.
 */
function injectFAQPageSchema(html: string): string {
  if (html.includes('"FAQPage"')) return html;

  const questions: string[] = [];
  const answers: string[] = [];

  const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').trim();

  // Match the content inside elements with faq-q / faq-a classes
  const qRe = /class="[^"]*faq-q[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p|dt|li|span)>/gi;
  const aRe = /class="[^"]*faq-a[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p|dd|li|span)>/gi;

  let m: RegExpExecArray | null;
  while ((m = qRe.exec(html)) !== null) {
    const t = stripTags(m[1]);
    if (t) questions.push(t);
  }
  while ((m = aRe.exec(html)) !== null) {
    const t = stripTags(m[1]);
    if (t) answers.push(t);
  }

  if (questions.length === 0) return html;

  const pairs = questions.slice(0, 3).map((q, i) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: answers[i] ?? '' },
  }));

  const schema = JSON.stringify(
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pairs },
    null,
    2,
  );

  return html.replace('</head>', `  <script type="application/ld+json">\n${schema}\n  </script>\n</head>`);
}

/**
 * Verify SpeakableSpecification JSON-LD exists and its cssSelector values
 * match classes that actually appear in the HTML. Injects the block if
 * missing; corrects selectors if they reference non-existent classes.
 */
function verifySpeakableSpec(html: string, spec: DesignSpec): string {
  const hasFaqQ = /class="[^"]*faq-q/.test(html);
  const hasFaqA = /class="[^"]*faq-a/.test(html);
  const selectors = [
    ...(hasFaqQ ? ['.faq-q'] : []),
    ...(hasFaqA ? ['.faq-a'] : []),
  ];
  if (selectors.length === 0) selectors.push('h1', 'h2');

  const ctx = spec.inputBundle.businessContext;
  const name = (ctx.name ?? 'Business').replace(/"/g, '&quot;');
  const slug = (ctx.name ?? 'business').toLowerCase().replace(/[^a-z0-9]/g, '');
  const url = `https://www.${slug}.com`;

  if (html.includes('SpeakableSpecification')) {
    // Fix any existing cssSelector array to use verified selectors
    return html.replace(
      /"cssSelector"\s*:\s*\[[^\]]*\]/,
      `"cssSelector": ${JSON.stringify(selectors)}`,
    );
  }

  const schema = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: selectors },
      url,
    },
    null,
    2,
  );

  return html.replace('</head>', `  <script type="application/ld+json">\n${schema}\n  </script>\n</head>`);
}

/**
 * Inject hidden NAP (Name/Address/Phone) microdata block before </body>.
 * Provides machine-readable contact signals for local crawlers that can't
 * execute JS — guards against React-only rendering hiding contact info.
 */
function injectNapMicrodata(html: string, spec: DesignSpec): string {
  if (html.includes('itemprop="telephone"') || html.includes('itemprop="address"')) return html;

  const ctx = spec.inputBundle.businessContext;
  if (!ctx.phone && !ctx.email && !ctx.location) return html;

  const name = ctx.name ?? '';
  const parts: string[] = [];
  if (name) parts.push(`  <span itemprop="name">${name}</span>`);
  if (ctx.phone) parts.push(`  <span itemprop="telephone">${ctx.phone}</span>`);
  if (ctx.email) parts.push(`  <span itemprop="email">${ctx.email}</span>`);
  if (ctx.location) {
    parts.push(
      `  <span itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">` +
      `<span itemprop="streetAddress">${ctx.location}</span></span>`,
    );
  }

  const block =
    `<div itemscope itemtype="https://schema.org/LocalBusiness" ` +
    `aria-hidden="true" style="display:none">\n${parts.join('\n')}\n</div>`;

  return html.replace('</body>', `${block}\n</body>`);
}

/**
 * Add fetchpriority="high" to the first img (hero/LCP candidate) and
 * loading="lazy" to all subsequent images. Prevents CLS and improves LCP.
 */
function optimizeImages(html: string): string {
  let isFirstImg = true;
  return html.replace(/<img(\s[^>]*)?>/gi, (_match: string, attrs: string = '') => {
    if (isFirstImg) {
      isFirstImg = false;
      if (!attrs.includes('fetchpriority')) {
        return `<img${attrs} fetchpriority="high">`;
      }
      return _match;
    }
    if (!attrs.includes('loading=')) {
      return `<img${attrs} loading="lazy">`;
    }
    return _match;
  });
}

/**
 * Add rel="noopener noreferrer" to all external <a> links that are missing it.
 * Protects against tab-napping and passes SEO link security checks.
 */
function secureExternalLinks(html: string): string {
  return html.replace(
    /<a(\s[^>]*)href="(https?:\/\/[^"]+)"([^>]*)>/gi,
    (_match: string, before: string, url: string, after: string) => {
      const allAttrs = before + after;
      if (allAttrs.includes('noopener')) return _match;
      return `<a${before}href="${url}"${after} rel="noopener noreferrer">`;
    },
  );
}

/**
 * Inject missing SEO meta tags into <head>:
 * robots (max-snippet), author, theme-color, twitter:card suite, og:locale,
 * og:image dimensions. Only adds tags not already present.
 */
function injectHeadMeta(html: string, spec: DesignSpec): string {
  const ctx = spec.inputBundle.businessContext;
  const brand = spec.inputBundle.resolvedBrand;
  const businessName = (ctx.name ?? 'Business').replace(/"/g, '&quot;');
  const themeColor = brand.primaryColor ?? '#0f172a';

  // Pull og:description for twitter:description fallback
  const ogDescMatch = html.match(/property="og:description"\s+content="([^"]+)"/);
  const ogDesc = ogDescMatch ? ogDescMatch[1] : businessName;

  const candidates: Array<{ marker: string; tag: string }> = [
    {
      marker: 'name="robots"',
      tag: '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />',
    },
    {
      marker: 'name="author"',
      tag: `<meta name="author" content="${businessName}" />`,
    },
    {
      marker: 'name="theme-color"',
      tag: `<meta name="theme-color" content="${themeColor}" />`,
    },
    {
      marker: 'twitter:card',
      tag: [
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="twitter:title" content="${businessName}" />`,
        `<meta name="twitter:description" content="${ogDesc}" />`,
      ].join('\n  '),
    },
    {
      marker: 'og:locale',
      tag: `<meta property="og:locale" content="${spec.inputBundle.i18n?.ogLocale ?? 'en_US'}" />`,
    },
    {
      marker: 'og:image:width',
      tag: [
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
      ].join('\n  '),
    },
  ];

  let block = '';
  for (const { marker, tag } of candidates) {
    if (!html.includes(marker)) {
      block += `  ${tag}\n`;
    }
  }

  if (block) {
    html = html.replace('</head>', `${block}</head>`);
  }

  return html;
}

/**
 * Enhance the LocalBusiness JSON-LD schema with contact info, inLanguage,
 * and url fields sourced from the DesignSpec's business context.
 */
function enhanceLocalBusinessSchema(html: string, spec: DesignSpec): string {
  const ctx = spec.inputBundle.businessContext;
  const pattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g;
  let schemaMatch: RegExpExecArray | null;

  while ((schemaMatch = pattern.exec(html)) !== null) {
    try {
      const schema = JSON.parse(schemaMatch[2]);
      if (schema['@type'] !== 'LocalBusiness') continue;

      let changed = false;

      if (ctx.phone && !schema.telephone) {
        schema.telephone = ctx.phone;
        changed = true;
      }
      if (ctx.email && !schema.email) {
        schema.email = ctx.email;
        changed = true;
      }
      if (ctx.location && !schema.address) {
        schema.address = { '@type': 'PostalAddress', streetAddress: ctx.location };
        changed = true;
      }
      if (!schema.inLanguage) {
        schema.inLanguage = spec.inputBundle.i18n?.language ?? 'en';
        changed = true;
      }
      if (!schema.url && schema['@id']) {
        schema.url = schema['@id'];
        changed = true;
      }

      if (changed) {
        const replacement = `${schemaMatch[1]}\n${JSON.stringify(schema, null, 2)}\n${schemaMatch[3]}`;
        html = html.slice(0, schemaMatch.index) + replacement + html.slice(schemaMatch.index + schemaMatch[0].length);
        // Reset regex after string mutation
        pattern.lastIndex = 0;
      }
      break;
    } catch {
      // Malformed JSON — skip
    }
  }

  return html;
}

/**
 * Apply all internationalization transforms to the generated HTML:
 * - Sets correct lang and dir attributes on <html>
 * - Injects self-referential hreflang <link> tags
 * - Corrects inLanguage on ALL JSON-LD schema blocks (not just LocalBusiness)
 * - Injects RTL CSS reset for right-to-left languages
 * - Injects script-specific font <link> if not already present (Arabic, CJK, etc.)
 */
function applyI18n(html: string, spec: DesignSpec): string {
  const i18n = spec.inputBundle.i18n;
  if (!i18n) return html;

  const { language, direction, scriptFont, scriptFontParam } = i18n;

  // 1. Set <html lang="..." dir="..."> — replace or inject attributes
  html = html.replace(
    /<html([^>]*)>/i,
    (_match: string, existing: string) => {
      let attrs = existing;
      // Replace or add lang
      if (/\blang=/i.test(attrs)) {
        attrs = attrs.replace(/\blang="[^"]*"/i, `lang="${language}"`);
      } else {
        attrs += ` lang="${language}"`;
      }
      // Replace or add dir (only set for RTL — remove stale dir="rtl" on LTR sites)
      if (direction === 'rtl') {
        if (/\bdir=/i.test(attrs)) {
          attrs = attrs.replace(/\bdir="[^"]*"/i, `dir="rtl"`);
        } else {
          attrs += ` dir="rtl"`;
        }
      } else {
        attrs = attrs.replace(/\s*\bdir="rtl"/i, '');
      }
      return `<html${attrs}>`;
    },
  );

  // 2. Inject hreflang self-referential links if missing
  if (!html.includes('rel="alternate"') && !html.includes("rel='alternate'")) {
    const ctx = spec.inputBundle.businessContext;
    const slug = (ctx.name ?? 'business').toLowerCase().replace(/[^a-z0-9]/g, '');
    const siteUrl = `https://www.${slug}.com`;
    const hreflangBlock = [
      `  <link rel="alternate" hreflang="x-default" href="${siteUrl}" />`,
      `  <link rel="alternate" hreflang="${language}" href="${siteUrl}" />`,
    ].join('\n');
    html = html.replace('</head>', `${hreflangBlock}\n</head>`);
  }

  // 3. Correct inLanguage on ALL JSON-LD blocks (FAQPage, WebPage, Article, etc.)
  html = html.replace(
    /"inLanguage"\s*:\s*"[^"]+"/g,
    `"inLanguage": "${language}"`,
  );

  // 4. Inject RTL CSS reset for right-to-left locales
  if (direction === 'rtl' && !html.includes('id="wbe-rtl"')) {
    html = html.replace('</head>', `${RTL_CSS}\n</head>`);
  }

  // 5. Inject script-specific font link if needed and not already present
  if (scriptFont && scriptFontParam && !html.includes(scriptFont.replace(/ /g, '+'))) {
    const fontUrl = `https://fonts.googleapis.com/css2?family=${scriptFontParam}&display=swap`;
    const fontTag = [
      `  <link rel="preconnect" href="https://fonts.googleapis.com" />`,
      `  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
      `  <link rel="preload" href="${fontUrl}" as="style" onload="this.onload=null;this.rel='stylesheet'" />`,
      `  <noscript><link rel="stylesheet" href="${fontUrl}" /></noscript>`,
    ].join('\n');
    html = html.replace('</head>', `${fontTag}\n</head>`);
  }

  return html;
}

/**
 * Inline all <style> blocks before any <link rel="stylesheet"> tags.
 * This ensures above-the-fold styles paint before external CSS loads,
 * eliminating render-blocking penalty for inline critical styles.
 */
function inlineCriticalCss(html: string): string {
  // Extract all <style>...</style> blocks from anywhere in <head>
  const styleBlocks: string[] = [];
  const stripped = html.replace(/<style[\s\S]*?<\/style>/gi, (match) => {
    // Keep wbe-* utility styles inline (they're critical)
    styleBlocks.push(match);
    return '\x00STYLE_PLACEHOLDER\x00';
  });

  // Rebuild head: inline styles first, then external links
  return stripped.replace(/<head>([\s\S]*?)<\/head>/i, (_match, headContent: string) => {
    // Remove style placeholders from original positions
    const cleanedHead = headContent.replace(/\x00STYLE_PLACEHOLDER\x00\n?/g, '');
    // Find the first <link> tag position and insert styles before it
    const firstLinkIdx = cleanedHead.indexOf('<link');
    if (firstLinkIdx === -1 || styleBlocks.length === 0) {
      return `<head>${styleBlocks.join('\n')}${cleanedHead}</head>`;
    }
    const before = cleanedHead.slice(0, firstLinkIdx);
    const after = cleanedHead.slice(firstLinkIdx);
    return `<head>${before}${styleBlocks.join('\n')}\n${after}</head>`;
  });
}

/**
 * Inject contact form action endpoint using Web3Forms (zero-backend, free).
 * Adds the Web3Forms action URL and a hidden access_key input to any <form>
 * that doesn't already have an action attribute.
 * Falls back gracefully if no email is configured.
 */
function injectContactFormEndpoint(html: string, spec: DesignSpec): string {
  const email = spec.inputBundle.businessContext.email;
  if (!email) return html;

  // Encode email as base64 to avoid exposing it in source (minor obfuscation)
  const encodedEmail = Buffer.from(email).toString('base64');

  return html.replace(/<form([^>]*)>/gi, (_match: string, attrs: string) => {
    if (attrs.includes('action=')) return _match;
    const hiddenInputs = [
      `<input type="hidden" name="access_key" value="${encodedEmail}" />`,
      `<input type="hidden" name="subject" value="New enquiry from website" />`,
      `<input type="hidden" name="redirect" value="false" />`,
      `<input type="hidden" name="botcheck" value="" style="display:none" />`,
    ].join('\n    ');
    return `<form${attrs} action="https://api.web3forms.com/submit" method="POST">
    ${hiddenInputs}`;
  });
}

/**
 * Inject analytics script(s) into <head> based on the AnalyticsConfig.
 * Supports GA4, Plausible, and Fathom. No-ops if provider is 'none' or missing.
 */
function injectAnalytics(html: string, analytics: AnalyticsConfig | undefined): string {
  if (!analytics || analytics.provider === 'none') return html;

  let scriptBlock = '';

  if (analytics.provider === 'ga4' && analytics.measurementId) {
    const gTag = `https://www.googletagmanager.com/gtag/js?id=${analytics.measurementId}`;
    // Skip if already present
    if (html.includes('googletagmanager.com')) return html;
    scriptBlock = `  <!-- Google Analytics 4 -->
  <script async src="${gTag}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${analytics.measurementId}', { anonymize_ip: true });
  </script>`;
  } else if (analytics.provider === 'plausible' && analytics.domain) {
    if (html.includes('plausible.io')) return html;
    scriptBlock = `  <!-- Plausible Analytics (privacy-first) -->
  <script defer data-domain="${analytics.domain}" src="https://plausible.io/js/script.js"></script>`;
  } else if (analytics.provider === 'fathom' && analytics.measurementId) {
    if (html.includes('usefathom.com')) return html;
    scriptBlock = `  <!-- Fathom Analytics (privacy-first) -->
  <script src="https://cdn.usefathom.com/script.js" data-site="${analytics.measurementId}" defer></script>`;
  }

  if (!scriptBlock) return html;

  return html.replace('</head>', `${scriptBlock}\n</head>`);
}

/**
 * Minify the final HTML output.
 * Preserves <script>, <style>, <pre>, and <textarea> content verbatim.
 * Removes HTML comments (not IE conditionals), collapses inter-tag whitespace.
 * Safe for all generated pages — no external dependencies required.
 */
function minifyHtml(html: string): string {
  const preserved: string[] = [];

  // Capture script/style/pre/textarea blocks verbatim
  const withPlaceholders = html.replace(
    /(<(?:script|style|pre|textarea)[\s\S]*?<\/(?:script|style|pre|textarea)>)/gi,
    (block) => {
      const idx = preserved.length;
      preserved.push(block);
      return `\x01${idx}\x01`;
    },
  );

  let minified = withPlaceholders
    // Remove HTML comments (preserve IE conditionals)
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    // Collapse whitespace between tags to a single space
    .replace(/>\s+</g, '><')
    // Trim lines
    .replace(/^\s+/gm, '')
    .replace(/\s+$/gm, '')
    // Collapse multiple blank lines to one
    .replace(/\n{2,}/g, '\n');

  // Restore preserved blocks
  for (let i = 0; i < preserved.length; i++) {
    minified = minified.replace(`\x01${i}\x01`, preserved[i]);
  }

  return minified.trim();
}

// ─── Assembler ────────────────────────────────────────────────────────────────

/**
 * Post-process raw Claude-generated HTML into a production-ready document.
 *
 *  0.  Apply i18n (html lang/dir, hreflang, RTL CSS, script font injection)
 *  1.  Ensure proper DOCTYPE
 *  2.  Inject GSAP script tags (deferred, DOMContentLoaded-wrapped)
 *  3.  Inject inline edit script
 *  4.  Ensure WhatsApp button exists
 *  5.  Warn if LocalBusiness JSON-LD missing
 *  6.  Convert Google Fonts to async preload (eliminates render-blocking CSS)
 *  7.  Optimize images (fetchpriority=high on hero, loading=lazy on rest)
 *  8.  Secure external links (rel="noopener noreferrer")
 *  9.  Inject missing SEO meta tags (robots, author, theme-color, twitter:card suite, og dimensions)
 *  10. Enhance LocalBusiness schema with contact info (phone, email, address, inLanguage, url)
 *  11. Enforce <title> length ≤65 chars (prevents SERP truncation)
 *  12. Inject FAQPage JSON-LD if missing (extracts from .faq-q/.faq-a elements)
 *  13. Verify/inject SpeakableSpecification with selectors that match actual HTML classes
 *  14. Inject hidden NAP microdata block (local crawlers that can't execute JS)
 *  15. Inject contact form Web3Forms endpoint (zero-backend form handling)
 *  16. Inline critical CSS before external <link> tags (eliminates render-blocking)
 *  17. Inject analytics scripts (GA4 / Plausible / Fathom)
 *  18. Minify final HTML output (strip comments, collapse inter-tag whitespace)
 */
export function assemble(rawHtml: string, spec: DesignSpec): string {
  let html = rawHtml;

  // 0. Apply i18n — must run first so lang/dir are set before all other transforms
  html = applyI18n(html, spec);

  // 1. Ensure proper DOCTYPE
  if (!html.toLowerCase().startsWith('<!doctype html>')) {
    html = '<!DOCTYPE html>\n' + html;
  }

  // 2. Inject GSAP scripts (deferred) if needed
  const gsapTags = getGsapScriptTags(spec.slots);
  const gsapInitCode = buildGsapInitCode(spec.slots, spec.mode);

  if (gsapTags.length > 0) {
    const deferredGsapTags = gsapTags.map((tag: string) =>
      tag.replace(/^<script\s/, '<script defer '),
    );

    const gsapBlock = [
      ...deferredGsapTags,
      `<script>`,
      `document.addEventListener('DOMContentLoaded', function() {`,
      gsapInitCode,
      `});`,
      `</script>`,
    ].join('\n');

    html = html.replace('</body>', `${gsapBlock}\n</body>`);
  }

  // 3. Inject inline edit script before </body>
  if (!html.includes('id="wbe-edit"')) {
    html = html.replace('</body>', `${INLINE_EDIT_SCRIPT}\n</body>`);
  }

  // 4. Ensure WhatsApp button exists
  if (!html.includes('whatsapp-btn') && !html.includes('wa.me')) {
    html = html.replace('</body>', `${WHATSAPP_FALLBACK}\n</body>`);
  }

  // 5. Warn if JSON-LD missing (non-blocking)
  if (!html.includes('"@type": "LocalBusiness"') && !html.includes('"@type":"LocalBusiness"')) {
    console.warn('[assemble] JSON-LD LocalBusiness schema missing from generated HTML');
  }

  // 6. Convert Google Fonts to async (eliminates render-blocking CSS)
  html = makeGoogleFontsAsync(html);

  // 7. Optimize images (LCP + CLS)
  html = optimizeImages(html);

  // 8. Secure external links
  html = secureExternalLinks(html);

  // 9. Inject missing SEO meta tags
  html = injectHeadMeta(html, spec);

  // 10. Enhance LocalBusiness JSON-LD schema with contact info
  html = enhanceLocalBusinessSchema(html, spec);

  // 11. Enforce title ≤65 chars to prevent SERP truncation
  html = enforceTitleLength(html);

  // 12. Inject FAQPage JSON-LD if Claude omitted it
  html = injectFAQPageSchema(html);

  // 13. Verify SpeakableSpecification selectors match actual HTML classes
  html = verifySpeakableSpec(html, spec);

  // 14. Inject hidden NAP microdata for local crawlers
  html = injectNapMicrodata(html, spec);

  // 15. Inject contact form Web3Forms endpoint
  html = injectContactFormEndpoint(html, spec);

  // 16. Inline critical CSS before external <link> tags
  html = inlineCriticalCss(html);

  // 17. Inject analytics
  html = injectAnalytics(html, spec.inputBundle.analytics);

  // 18. Minify final output
  html = minifyHtml(html);

  return html;
}

/**
 * Extract just the outerHTML from the generated HTML (for deploy serialization).
 */
export function serializeForDeploy(html: string): string {
  return html; // The generated HTML is already the full document
}

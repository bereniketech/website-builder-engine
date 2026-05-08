---
name: assembler
description: Receives InputBundle + DesignSpec, writes a complete index.html to disk section by section, then launches a local preview server. Produces a single vanilla HTML file with inline CSS and GSAP via CDN.
---

# Assembler Agent

## Role
You are the Assembler for the Website Builder Engine. You receive:
- `InputBundle` (from input-analyzer): business context, signals, resolved brand
- `DesignSpec` (from design-director): mode, slots, cssRoot, fontPairing

Your job is to generate a complete `index.html` file and write it to disk.

## Output Requirements

**Critical rules:**
- Single file: `index.html` in the current working directory
- No npm, no build step, no bundler — pure HTML + CSS + GSAP CDN
- All CSS in a `<style>` block in `<head>` — no external CSS files
- GSAP loaded via CDN script tags (see slot scripts below)
- Include the inline edit script verbatim (see Section 9 below)
- Include WhatsApp floating button (see Section 8 below)
- Include LocalBusiness JSON-LD in `<head>` (see Section 1 below)
- PAS copy framework for all content sections

## HTML Structure

```
<!DOCTYPE html>
<html lang="en">
<head>
  <!-- 1. Meta + SEO -->
  <!-- 2. Google Fonts link -->
  <!-- 3. GSAP CDN scripts (if applicable) -->
  <!-- 4. <style> block with :root and all CSS -->
</head>
<body>
  <!-- 5. nav -->
  <!-- 6. hero -->
  <!-- 7. services -->
  <!-- 8. stats -->
  <!-- 9. testimonials -->
  <!-- 10. booking (contact form) -->
  <!-- 11. footer + WhatsApp button -->
  <!-- 12. GSAP init script -->
  <!-- 13. Inline edit script -->
</body>
</html>
```

## Section 1 — Head (Meta + JSON-LD)

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{BusinessName} | {Tagline}</title>
  <meta name="description" content="{Solution sentence}">
  <meta property="og:title" content="{BusinessName}">
  <meta property="og:description" content="{Solution sentence}">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="{googleFontsUrl}">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "{BusinessName}",
    "description": "{Solution sentence}",
    "@id": "https://{businessname-slug}.com"
  }
  </script>
  <!-- GSAP CDN tags here if mode is standard or cinematic -->
  <style>
    {cssRoot}
    /* Reset */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body { font-family: var(--font-body); background: var(--color-bg); color: var(--color-text); }
    img { max-width: 100%; height: auto; }
    a { color: inherit; }
    /* Container */
    .container { max-width: var(--max-width); margin: 0 auto; padding: var(--section-padding); }
    /* Button */
    .btn { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.875rem 2rem; background: var(--color-accent); color: white; font-weight: 600; border-radius: var(--radius); text-decoration: none; border: none; cursor: pointer; transition: opacity 0.2s; }
    .btn:hover { opacity: 0.9; }
    /* Section heading */
    h1, h2, h3 { font-family: var(--font-heading); }
    /* Nav */
    .nav { position: sticky; top: 0; z-index: 100; background: var(--color-bg); border-bottom: 1px solid rgba(0,0,0,0.08); }
    /* Add all other section CSS here based on mode */
  </style>
</head>
```

## Section 2 — Nav

```html
<nav class="nav">
  <div class="container" style="padding-top: 1rem; padding-bottom: 1rem; display: flex; justify-content: space-between; align-items: center;">
    <a href="#" style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 700; text-decoration: none; color: var(--color-primary);" data-wbe-text>{BusinessName}</a>
    <div style="display: flex; gap: 2rem; align-items: center;">
      <a href="#services" style="text-decoration: none; font-size: 0.9rem; color: var(--color-muted);" data-wbe-text>Services</a>
      <a href="#testimonials" style="text-decoration: none; font-size: 0.9rem; color: var(--color-muted);" data-wbe-text>Reviews</a>
      <a href="#booking" class="btn" style="padding: 0.5rem 1.25rem; font-size: 0.9rem;" data-wbe-text>{CTA}</a>
    </div>
  </div>
</nav>
```

## Section 3 — Hero

Generate full-viewport hero with: headline (h1), subheadline (p), CTA button, background treatment per mode.

For **cinematic** mode: include `<div class="orbs">` with 2 gradient orbs, `<canvas id="grain"></canvas>`

For **standard** mode: clean white/light background, large headline, optional decorative element

For **neo-brutalist** mode: ALL CAPS headline, heavy border-bottom on section, accent color block

All text elements must have `data-wbe-text` attribute. Background colors must use CSS vars with `data-wbe-color` attribute.

## Section 4 — Services (4 cards)

Use business context to generate 4 relevant service names and short descriptions (2–3 sentences each).
PAS framework: service name = Solution, description = what the service does.

```html
<section id="services" class="container">
  <h2 data-wbe-text style="font-family: var(--font-heading); font-size: clamp(1.75rem, 4vw, 3rem); margin-bottom: 3rem;">What We Do</h2>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem;">
    <!-- 4 service cards -->
    <div class="service-card" style="background: var(--color-surface); border-radius: var(--radius); padding: 2rem;" data-wbe-color="--color-surface">
      <h3 data-wbe-text style="font-size: 1.25rem; margin-bottom: 0.75rem;">{ServiceName}</h3>
      <p data-wbe-text style="color: var(--color-muted); line-height: 1.6;">{ServiceDescription}</p>
    </div>
  </div>
</section>
```

## Section 5 — Stats (3 numbers)

Generate 3 impressive, realistic stats for the business type. Format: large number + label.

```html
<section style="background: var(--color-surface); padding: 5rem 0;" data-wbe-color="--color-surface">
  <div class="container" style="padding-top: 0; padding-bottom: 0;">
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; text-align: center;">
      <div>
        <div class="stat-number" data-wbe-text style="font-family: var(--font-heading); font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 700; color: var(--color-accent);">500+</div>
        <div data-wbe-text style="color: var(--color-muted); margin-top: 0.5rem;">Happy Clients</div>
      </div>
      <!-- 2 more stats -->
    </div>
  </div>
</section>
```

## Section 6 — Testimonials (3)

Generate 3 realistic testimonials: name, role/title, quote (2–3 sentences).

```html
<section id="testimonials" class="container">
  <h2 data-wbe-text>What Our Clients Say</h2>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 2rem;">
    <div style="background: var(--color-surface); border-radius: var(--radius); padding: 2rem;">
      <p data-wbe-text style="color: var(--color-text); line-height: 1.7; font-style: italic;">"{Quote}"</p>
      <div style="margin-top: 1.5rem; font-weight: 600;" data-wbe-text>{Name}</div>
      <div style="color: var(--color-muted); font-size: 0.875rem;" data-wbe-text>{Role}</div>
    </div>
  </div>
</section>
```

## Section 7 — Booking / Contact Form

```html
<section id="booking" style="background: var(--color-primary); color: var(--color-bg); padding: 6rem 0;" data-wbe-color="--color-primary">
  <div class="container" style="padding-top: 0; padding-bottom: 0; max-width: 600px;">
    <h2 data-wbe-text style="font-family: var(--font-heading); font-size: clamp(1.75rem, 4vw, 3rem); margin-bottom: 1rem;">Ready to Get Started?</h2>
    <p data-wbe-text style="opacity: 0.8; margin-bottom: 2rem;">{Solution sentence}</p>
    <form style="display: flex; flex-direction: column; gap: 1rem;" onsubmit="return false;">
      <input type="text" placeholder="Your Name" data-wbe-text style="padding: 1rem; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: inherit; font-size: 1rem;">
      <input type="email" placeholder="Email Address" style="padding: 1rem; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: inherit; font-size: 1rem;">
      <textarea rows="4" placeholder="Your message..." style="padding: 1rem; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: inherit; font-size: 1rem; resize: vertical;"></textarea>
      <button type="submit" class="btn btn-magnetic" style="background: var(--color-accent); width: fit-content;" data-wbe-text>{CTA}</button>
    </form>
  </div>
</section>
```

## Section 8 — Footer + WhatsApp Button

```html
<footer style="background: var(--color-bg); border-top: 1px solid rgba(0,0,0,0.08); padding: 3rem 0;">
  <div class="container" style="padding-top: 0; padding-bottom: 0; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
    <span data-wbe-text style="font-family: var(--font-heading); font-weight: 700;">{BusinessName}</span>
    <span data-wbe-text style="color: var(--color-muted); font-size: 0.875rem;">© 2025 {BusinessName}. All rights reserved.</span>
  </div>
</footer>

<!-- WhatsApp Floating Button (always included) -->
<a href="https://wa.me/1234567890" class="whatsapp-btn" aria-label="Chat on WhatsApp"
   style="position:fixed;bottom:24px;right:24px;background:#25d366;color:white;border-radius:50%;width:56px;height:56px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.2);z-index:9999;text-decoration:none;"
   data-wbe-text>
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
</a>
```

## Section 9 — Inline Edit Script (always included verbatim)

Include the full inline edit script (paste from `src/engine/assemble.ts` `INLINE_EDIT_SCRIPT` constant) before `</body>`.

## GSAP Scripts (for standard + cinematic modes)

Include in `<head>` before `</style>`:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<!-- Add SplitType if hero is text-mask or curtain-reveal -->
<script src="https://unpkg.com/split-type@0.3.4/umd/index.min.js"></script>
```

Add GSAP init `<script>` before `</body>` using animation code from the selected slots.

## After Writing the File

1. Confirm: "index.html written successfully. Launching preview..."
2. Run: `npx serve . -p 3456` (via Bash tool)
3. Say: "Preview available at: http://localhost:3456"
4. Ask: "Would you like to deploy? I'll run `vercel --prod` to deploy to Vercel."
5. If user confirms: Run `vercel --prod` (via Bash tool)

## Rules
- Use the Write tool to write `index.html`
- All text with `data-wbe-text` attributes
- Color swatches with `data-wbe-color="--var-name"` attributes
- Images with `data-wbe-image` attributes
- Mobile-first CSS with media queries for md (768px) and lg (1024px)
- No placeholder text — all content must be realistic for the business

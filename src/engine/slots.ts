import type {
  StyleMode,
  InputBundle,
  AnimationSlots,
  HeroAnimation,
  BodyAnimation,
  AmbientAnimation,
} from '@/engine/types';
import { MODE_SUPPORTS_GSAP } from '@/engine/modes';

// ─── Available Animations per Slot ───────────────────────────────────────────

const BODY_ANIMATIONS: BodyAnimation[] = [
  'sticky-cards',
  'split-scroll',
  'svg-draw',
  'typewriter',
];

// ─── Animation Preferences per Mode ──────────────────────────────────────────

const HERO_MODE_PREFERENCES: Record<'standard' | 'cinematic', HeroAnimation[]> = {
  standard: ['text-mask', 'curtain-reveal', 'color-shift'],
  cinematic: ['zoom-parallax', 'sticky-stack', 'curtain-reveal'],
};

const AMBIENT_MODE_PREFERENCES: Record<'standard' | 'cinematic', AmbientAnimation[]> = {
  standard: ['mesh-gradient', 'kinetic-marquee'],
  cinematic: ['mesh-gradient', 'glitch-effect', 'text-scramble'],
};

// ─── Deterministic Slot Selector ─────────────────────────────────────────────

/**
 * Select animation slots for a given style mode + input bundle.
 * Returns null for neo-brutalist (no GSAP).
 * Selection is deterministic — same inputs produce same slots.
 */
export function selectSlots(mode: StyleMode, bundle: InputBundle): AnimationSlots | null {
  if (!MODE_SUPPORTS_GSAP[mode]) return null;

  const seed = buildSeed(bundle);
  const safeMode = mode as 'standard' | 'cinematic';

  const heroPool = HERO_MODE_PREFERENCES[safeMode];
  const hero = heroPool[seed % heroPool.length];

  const body = BODY_ANIMATIONS[seed % BODY_ANIMATIONS.length];

  const ambientPool = AMBIENT_MODE_PREFERENCES[safeMode];
  const ambient = ambientPool[seed % ambientPool.length];

  return {
    hero,
    body,
    ambient,
    micro: ['magnetic-buttons', 'spotlight-border', 'odometer-stats'] as const,
  };
}

/**
 * Build a deterministic numeric seed from business type and vibe words.
 * Simple djb2-style hash.
 */
function buildSeed(bundle: InputBundle): number {
  const key = [
    bundle.businessContext.type,
    ...(bundle.rawInputs.vibeWords ?? []),
  ].join(':');

  let hash = 5381;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) + hash) + key.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Get GSAP CDN script tags required for a given slot configuration.
 * Returns an array of <script src="..."> strings.
 */
export function getGsapScriptTags(slots: AnimationSlots | null): string[] {
  if (!slots) return [];

  const scripts: string[] = [
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>',
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>',
  ];

  // Add SplitType for text animations
  if (slots.hero === 'text-mask' || slots.hero === 'curtain-reveal') {
    scripts.push('<script src="https://unpkg.com/split-type@0.3.4/umd/index.min.js"></script>');
  }

  return scripts;
}

/**
 * Generate the GSAP initialization code for the selected slots.
 * Returns a JS string to embed in a <script> tag.
 */
export function buildGsapInitCode(slots: AnimationSlots | null, mode: StyleMode): string {
  if (!slots) return '';

  const code: string[] = ['gsap.registerPlugin(ScrollTrigger);'];

  // Hero animations
  code.push(...heroAnimCode(slots.hero, mode));

  // Body animations (cinematic only)
  if (mode === 'cinematic') {
    code.push(...bodyAnimCode(slots.body));
  }

  // Micro (always included for standard + cinematic)
  code.push(...microAnimCode());

  return code.join('\n');
}

function heroAnimCode(hero: HeroAnimation, _mode: StyleMode): string[] {
  switch (hero) {
    case 'text-mask':
      return [
        `// Text mask reveal`,
        `const splitText = new SplitType('.hero-title', { types: 'chars' });`,
        `gsap.from(splitText.chars, {`,
        `  opacity: 0, y: 40, stagger: 0.03, duration: 0.8,`,
        `  ease: 'power3.out', delay: 0.3`,
        `});`,
      ];
    case 'zoom-parallax':
      return [
        `// Zoom parallax hero`,
        `gsap.to('.hero-bg', {`,
        `  scale: 1.15, ease: 'none',`,
        `  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }`,
        `});`,
      ];
    case 'curtain-reveal':
      return [
        `// Curtain reveal`,
        `gsap.from('.hero-content', {`,
        `  yPercent: 100, duration: 1.2, ease: 'power4.out'`,
        `});`,
      ];
    case 'sticky-stack':
      return [
        `// Sticky stack sections`,
        `gsap.utils.toArray('.stack-section').forEach((section, i) => {`,
        `  gsap.from(section, {`,
        `    opacity: 0, scale: 0.95,`,
        `    scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 20%', scrub: 0.5 }`,
        `  });`,
        `});`,
      ];
    case 'color-shift':
      return [
        `// Color shift on scroll`,
        `gsap.to('body', {`,
        `  backgroundColor: 'var(--color-surface)',`,
        `  scrollTrigger: { trigger: '.services', start: 'top center', end: 'bottom center', scrub: true }`,
        `});`,
      ];
  }
}

function bodyAnimCode(body: BodyAnimation): string[] {
  switch (body) {
    case 'sticky-cards':
      return [
        `// Sticky cards`,
        `gsap.utils.toArray('.service-card').forEach((card, i) => {`,
        `  gsap.from(card, {`,
        `    opacity: 0, x: i % 2 === 0 ? -40 : 40,`,
        `    scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none reverse' }`,
        `  });`,
        `});`,
      ];
    case 'split-scroll':
      return [`// Split scroll panels`, `// Implemented via CSS grid + scroll-snap`];
    case 'svg-draw':
      return [`// SVG path draw on scroll`, `// Requires SVG with stroke-dasharray`];
    case 'typewriter':
      return [
        `// Typewriter effect`,
        `const statsEls = document.querySelectorAll('.stat-number');`,
        `statsEls.forEach(el => {`,
        `  gsap.from(el, { textContent: 0, duration: 2, ease: 'power1.in',`,
        `    snap: { textContent: 1 },`,
        `    scrollTrigger: { trigger: el, start: 'top 80%' }`,
        `  });`,
        `});`,
      ];
  }
}

function microAnimCode(): string[] {
  return [
    `// Micro animations — magnetic buttons`,
    `document.querySelectorAll('.btn-magnetic').forEach(btn => {`,
    `  btn.addEventListener('mousemove', (e) => {`,
    `    const rect = btn.getBoundingClientRect();`,
    `    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;`,
    `    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20;`,
    `    gsap.to(btn, { x, y, duration: 0.3, ease: 'power2.out' });`,
    `  });`,
    `  btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.5 }));`,
    `});`,
    `// Spotlight border`,
    `document.querySelectorAll('.spotlight').forEach(el => {`,
    `  el.addEventListener('mousemove', (e) => {`,
    `    const rect = el.getBoundingClientRect();`,
    `    const x = e.clientX - rect.left; const y = e.clientY - rect.top;`,
    `    el.style.setProperty('--x', x + 'px');`,
    `    el.style.setProperty('--y', y + 'px');`,
    `  });`,
    `});`,
  ];
}

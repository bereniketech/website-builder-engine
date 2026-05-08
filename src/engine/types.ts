// ─── Signal Types ───────────────────────────────────────────────────────────

/** Signal category from user input */
export type SignalType = 'A' | 'B' | 'C' | 'D' | 'E';

/** Mapping:
 *  A = Visual (screenshot, style image)
 *  B = Research (URL to analyze)
 *  C = Assets (logo, hex color, font name)
 *  D = Motion (video reference, Motionies URL)
 *  E = Semantic (vibe words, text description, business type)
 */

/** A resolved input signal */
export interface Signal {
  type: SignalType;
  value: string | string[];
  confidence: number; // 0–1
  source: string;     // human-readable label, e.g. "screenshot upload"
}

// ─── Raw Inputs ─────────────────────────────────────────────────────────────

/** Raw user inputs before classification */
export interface RawInputs {
  screenshot?: string;    // base64 data URL or Blob URL
  url?: string;           // URL to analyze
  logoFile?: string;      // base64 data URL or Blob URL
  hexColor?: string;      // e.g. "#3b82f6"
  fontName?: string;      // Google Fonts name
  videoUrl?: string;      // reference video URL
  vibeWords?: string[];   // e.g. ["minimal", "luxury", "bold"]
  textDescription?: string;
  businessType?: string;  // e.g. "restaurant", "law firm", "gym"
  businessName?: string;
}

// ─── Resolved Brand ─────────────────────────────────────────────────────────

export interface ResolvedBrand {
  primaryColor?: string;   // hex
  accentColor?: string;    // hex
  fontHeading?: string;    // Google Fonts name
  fontBody?: string;       // Google Fonts name
  logoUrl?: string;        // URL to logo (Vercel Blob or original)
}

// ─── Business Context ────────────────────────────────────────────────────────

export interface BusinessContext {
  type: string;        // e.g. "restaurant"
  name?: string;       // e.g. "Joe's Bistro"
  tagline?: string;    // generated or provided
  description?: string;
  location?: string;
  phone?: string;
  email?: string;
}

// ─── Input Bundle ─────────────────────────────────────────────────────────────

/** Fully classified and resolved input, passed to design engine */
export interface InputBundle {
  signals: Signal[];
  styleMode: StyleMode;         // resolved from signals
  conflictLog: string[];        // human-readable conflict resolution notes
  rawInputs: RawInputs;
  resolvedBrand: ResolvedBrand;
  businessContext: BusinessContext;
}

// ─── Style Modes ────────────────────────────────────────────────────────────

export type StyleMode = 'standard' | 'cinematic' | 'neo-brutalist';

// ─── Animation Slots ─────────────────────────────────────────────────────────

export type HeroAnimation =
  | 'text-mask'
  | 'sticky-stack'
  | 'zoom-parallax'
  | 'curtain-reveal'
  | 'color-shift';

export type BodyAnimation =
  | 'sticky-cards'
  | 'split-scroll'
  | 'svg-draw'
  | 'typewriter';

export type AmbientAnimation =
  | 'mesh-gradient'
  | 'kinetic-marquee'
  | 'glitch-effect'
  | 'text-scramble';

export type MicroAnimation = 'magnetic-buttons' | 'spotlight-border' | 'odometer-stats';

export interface AnimationSlots {
  hero: HeroAnimation;
  body: BodyAnimation;
  ambient: AmbientAnimation;
  micro: readonly ['magnetic-buttons', 'spotlight-border', 'odometer-stats']; // always these 3
}

// ─── Font Pairing ─────────────────────────────────────────────────────────────

export interface FontPairing {
  heading: string;         // Google Fonts name
  body: string;            // Google Fonts name
  googleFontsUrl: string;  // full <link> href
}

// ─── Design Spec ─────────────────────────────────────────────────────────────

/** Output from design-director — complete design decision set */
export interface DesignSpec {
  mode: StyleMode;
  slots: AnimationSlots | null; // null for neo-brutalist (no GSAP)
  cssRoot: string;              // full `:root { }` block as a string
  fontPairing: FontPairing;
  inputBundle: InputBundle;
}

// ─── API Contracts ────────────────────────────────────────────────────────────

export interface GenerateRequest {
  inputBundle: InputBundle;
}

export interface GenerateResponse {
  html: string;
  designSpec: DesignSpec;
  generationId: string;
}

export interface UploadResponse {
  url: string; // Vercel Blob URL
}

export interface DeployRequest {
  html: string;
}

export interface DeployResponse {
  deploymentUrl: string;
  inspectorUrl: string;
}

// ─── Vibe → Mode Map ─────────────────────────────────────────────────────────

/** Map vibe words to style mode */
export const VIBE_MODE_MAP: Record<string, StyleMode> = {
  // Standard
  clean: 'standard',
  minimal: 'standard',
  professional: 'standard',
  corporate: 'standard',
  simple: 'standard',
  modern: 'standard',
  light: 'standard',
  fresh: 'standard',
  // Cinematic
  cinematic: 'cinematic',
  luxury: 'cinematic',
  dark: 'cinematic',
  elegant: 'cinematic',
  dramatic: 'cinematic',
  premium: 'cinematic',
  moody: 'cinematic',
  editorial: 'cinematic',
  high_end: 'cinematic',
  // Neo-Brutalist
  brutal: 'neo-brutalist',
  raw: 'neo-brutalist',
  bold: 'neo-brutalist',
  newsprint: 'neo-brutalist',
  typewriter: 'neo-brutalist',
  punk: 'neo-brutalist',
  zine: 'neo-brutalist',
};

// ─── Business Type → Copy Defaults ──────────────────────────────────────────

export interface BusinessDefaults {
  headline: string;
  subheadline: string;
  problem: string;
  agitate: string;
  solution: string;
  services: string[];
  cta: string;
}

export const BUSINESS_DEFAULTS: Record<string, BusinessDefaults> = {
  restaurant: {
    headline: 'Taste the Difference',
    subheadline: 'Fresh ingredients. Unforgettable flavors.',
    problem: "You're tired of mediocre dining experiences.",
    agitate: 'Every meal should be an experience, not just sustenance.',
    solution: 'We craft every dish with passion and the finest local ingredients.',
    services: ['Dine In', 'Takeaway', 'Private Events', 'Catering'],
    cta: 'Reserve a Table',
  },
  gym: {
    headline: 'Transform Your Body. Transform Your Life.',
    subheadline: 'Expert coaching. Real results.',
    problem: "You've tried and failed to get in shape on your own.",
    agitate: 'Without the right guidance, months of effort lead nowhere.',
    solution: 'Our coaches build personalized programs that actually work.',
    services: ['Personal Training', 'Group Classes', 'Nutrition Plans', 'Online Coaching'],
    cta: 'Start Your Free Trial',
  },
  'law firm': {
    headline: 'Your Rights. Our Fight.',
    subheadline: 'Experienced legal counsel when it matters most.',
    problem: 'Legal challenges can feel overwhelming without the right advocate.',
    agitate: 'The wrong legal strategy can cost you everything.',
    solution: 'Our attorneys bring decades of experience to every case.',
    services: ['Corporate Law', 'Employment Law', 'Litigation', 'Contracts'],
    cta: 'Book a Free Consultation',
  },
  default: {
    headline: 'Built For You',
    subheadline: 'Professional. Reliable. Results-driven.',
    problem: "Finding the right partner for your needs is harder than it should be.",
    agitate: 'Most providers overpromise and underdeliver.',
    solution: 'We deliver consistent results with transparent communication.',
    services: ['Service One', 'Service Two', 'Service Three', 'Service Four'],
    cta: 'Get Started Today',
  },
};

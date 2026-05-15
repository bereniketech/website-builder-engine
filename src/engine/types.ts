import type { I18nConfig } from '@/engine/i18n';

// Re-export so callers can import I18nConfig from types without knowing the module
export type { I18nConfig };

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
  /** BCP 47 locale tag: "en-US", "ar-SA", "hi-IN". Defaults to "en-US". */
  locale?: string;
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

// ─── Analytics Config ─────────────────────────────────────────────────────────

export type AnalyticsProvider = 'ga4' | 'plausible' | 'fathom' | 'none';

export interface AnalyticsConfig {
  /** Analytics provider to inject */
  provider: AnalyticsProvider;
  /** GA4 measurement ID (G-XXXXXXXX) or Fathom site ID */
  measurementId?: string;
  /** Plausible: your domain (e.g. "example.com") */
  domain?: string;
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
  /** Resolved locale/direction/script info. Always present — defaults to en-US. */
  i18n: I18nConfig;
  /** Optional analytics provider to inject into every generated page. */
  analytics?: AnalyticsConfig;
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

export interface SeoFiles {
  robotsTxt: string;
  sitemapXml: string;
  llmsTxt: string;
}

export interface GenerateResponse {
  html: string;
  designSpec: DesignSpec;
  generationId: string;
  /** SEO companion files — robots.txt, sitemap.xml, llms.txt */
  seoFiles: SeoFiles;
  /** OG image as SVG string — upload to Blob storage to get a public URL */
  ogImageSvg?: string;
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
  // ─── Food & Hospitality ───────────────────────────────────────────────────
  restaurant: {
    headline: 'Taste the Difference',
    subheadline: 'Fresh ingredients. Unforgettable flavors.',
    problem: "You're tired of mediocre dining experiences.",
    agitate: 'Every meal should be an experience, not just sustenance.',
    solution: 'We craft every dish with passion and the finest local ingredients.',
    services: ['Dine In', 'Takeaway', 'Private Events', 'Catering'],
    cta: 'Reserve a Table',
  },
  cafe: {
    headline: 'Your Daily Ritual, Perfected.',
    subheadline: 'Specialty coffee. Cozy atmosphere. Real community.',
    problem: "Generic coffee chains don't care about your morning.",
    agitate: "Life's too short for bad coffee in a soulless space.",
    solution: "Expertly sourced beans, trained baristas, and a space you'll love.",
    services: ['Specialty Coffee', 'Fresh Pastries', 'Co-Working Space', 'Private Events'],
    cta: 'Find Us',
  },
  bakery: {
    headline: 'Baked With Love. Delivered Fresh.',
    subheadline: 'Artisan bread and pastries made from scratch every morning.',
    problem: 'Mass-produced baked goods lack the soul of a real bakery.',
    agitate: 'Preservatives and shortcuts show up in every tasteless bite.',
    solution: 'We bake in small batches using traditional methods and local flour.',
    services: ['Sourdough Bread', 'Pastries', 'Custom Cakes', 'Wholesale'],
    cta: 'Order Fresh Today',
  },
  'food truck': {
    headline: 'Gourmet Food. No Walls Required.',
    subheadline: 'Find us on the streets. Follow us online.',
    problem: "Great food shouldn't be trapped inside four walls.",
    agitate: "You deserve chef-quality meals wherever you are.",
    solution: 'We bring bold flavours to your neighbourhood, event, or office park.',
    services: ['Street Service', 'Corporate Catering', 'Private Events', 'Food Markets'],
    cta: 'Find Our Location',
  },
  bar: {
    headline: 'Every Night Worth Remembering.',
    subheadline: 'Craft cocktails. Live music. Great company.',
    problem: "Most bars are forgettable. Yours shouldn't be.",
    agitate: 'Watered-down drinks and bad playlists kill any vibe.',
    solution: 'Expert mixologists, curated music, and an atmosphere you can feel.',
    services: ['Craft Cocktails', 'Live Music Nights', 'Private Hire', 'Happy Hour'],
    cta: 'Book a Table',
  },

  // ─── Health & Wellness ───────────────────────────────────────────────────
  gym: {
    headline: 'Transform Your Body. Transform Your Life.',
    subheadline: 'Expert coaching. Real results.',
    problem: "You've tried and failed to get in shape on your own.",
    agitate: 'Without the right guidance, months of effort lead nowhere.',
    solution: 'Our coaches build personalized programs that actually work.',
    services: ['Personal Training', 'Group Classes', 'Nutrition Plans', 'Online Coaching'],
    cta: 'Start Your Free Trial',
  },
  spa: {
    headline: 'Your Sanctuary. Your Reset.',
    subheadline: 'Luxury treatments. Complete relaxation.',
    problem: 'Modern life demands more than you can give without recovery.',
    agitate: 'Chronic stress quietly destroys your health, focus, and joy.',
    solution: 'We restore your body and mind with evidence-backed spa therapies.',
    services: ['Massage Therapy', 'Facials', 'Body Treatments', 'Wellness Packages'],
    cta: 'Book a Treatment',
  },
  salon: {
    headline: 'Look Incredible. Feel Invincible.',
    subheadline: 'Expert stylists. Premium products.',
    problem: "A bad haircut shouldn't ruin your confidence for weeks.",
    agitate: 'Rushed stylists and cheap products leave you disappointed every time.',
    solution: 'Our experienced team takes time to understand exactly what you want.',
    services: ['Hair Styling', 'Colour & Highlights', 'Treatments', 'Bridal'],
    cta: 'Book Your Appointment',
  },
  barbershop: {
    headline: 'Sharp Cuts. No Nonsense.',
    subheadline: 'Classic craft. Modern precision.',
    problem: "Most barbershops rush you in and out without caring.",
    agitate: 'You deserve more than a generic fade and a forced conversation.',
    solution: 'Our barbers are craftsmen who take pride in every cut and shave.',
    services: ['Classic Haircuts', 'Straight Razor Shaves', 'Beard Grooming', 'Kids Cuts'],
    cta: 'Book Your Cut',
  },
  dental: {
    headline: "A Smile You're Proud Of.",
    subheadline: 'Gentle dentistry. Stunning results.',
    problem: "Dental anxiety keeps too many people from the care they need.",
    agitate: 'Neglecting dental health leads to pain, expense, and embarrassment.',
    solution: 'Our gentle approach and modern techniques make every visit comfortable.',
    services: ['General Dentistry', 'Cosmetic Dentistry', 'Orthodontics', 'Implants'],
    cta: 'Book a Check-Up',
  },
  medical: {
    headline: 'Your Health. Our Priority.',
    subheadline: 'Compassionate care from experienced professionals.',
    problem: 'Navigating healthcare feels confusing and impersonal.',
    agitate: 'Long wait times and rushed appointments leave you with more questions than answers.',
    solution: 'We take time to understand your full picture and create a personal care plan.',
    services: ['General Practice', 'Preventive Care', 'Specialist Referrals', 'Telehealth'],
    cta: 'Book an Appointment',
  },
  yoga: {
    headline: 'Find Your Calm. Build Your Strength.',
    subheadline: 'Yoga for every body. Every level.',
    problem: "Stress and tension accumulate faster than most people can manage.",
    agitate: 'Without a consistent practice, your body and mind pay the price.',
    solution: 'Our classes meet you where you are and guide you to where you want to be.',
    services: ['Hatha Yoga', 'Vinyasa Flow', 'Yin & Restorative', 'Private Sessions'],
    cta: 'Try a Free Class',
  },

  // ─── Professional Services ────────────────────────────────────────────────
  'law firm': {
    headline: 'Your Rights. Our Fight.',
    subheadline: 'Experienced legal counsel when it matters most.',
    problem: 'Legal challenges can feel overwhelming without the right advocate.',
    agitate: 'The wrong legal strategy can cost you everything.',
    solution: 'Our attorneys bring decades of experience to every case.',
    services: ['Corporate Law', 'Employment Law', 'Litigation', 'Contracts'],
    cta: 'Book a Free Consultation',
  },
  accountant: {
    headline: 'Numbers That Tell Your Story.',
    subheadline: 'Tax, accounting, and financial strategy done right.',
    problem: 'Poor financial management silently kills businesses and personal wealth.',
    agitate: "By the time you notice the problem, it's already expensive to fix.",
    solution: 'We catch issues early and build strategies that keep more money where it belongs.',
    services: ['Tax Preparation', 'Bookkeeping', 'Payroll', 'Financial Planning'],
    cta: 'Schedule a Free Review',
  },
  consulting: {
    headline: 'Clarity That Drives Results.',
    subheadline: 'Strategic consulting for ambitious organisations.',
    problem: 'Complex problems require clear thinking — and most organisations are too close to their own.',
    agitate: 'Wasted resources, missed opportunities, and indecision compound over time.',
    solution: 'We bring outside perspective, proven frameworks, and direct accountability.',
    services: ['Strategy', 'Operations', 'Change Management', 'Market Expansion'],
    cta: 'Start a Conversation',
  },
  coaching: {
    headline: 'Unlock Your Potential.',
    subheadline: 'Executive and life coaching for breakthrough performance.',
    problem: "You know what you want, but something keeps getting in the way.",
    agitate: 'Without accountability and a clear framework, goals stay as ideas.',
    solution: 'We create measurable plans and hold you to them with expert support.',
    services: ['Executive Coaching', 'Life Coaching', 'Career Coaching', 'Team Coaching'],
    cta: 'Book a Discovery Call',
  },
  tutoring: {
    headline: "Every Student Can Succeed.",
    subheadline: 'Personalised tutoring that builds real understanding.',
    problem: 'Crowded classrooms leave struggling students behind.',
    agitate: 'Falling behind early compounds into larger gaps and lower confidence.',
    solution: 'Our tutors identify the root of each gap and build genuine comprehension.',
    services: ['Maths Tutoring', 'English', 'Science', 'Exam Preparation'],
    cta: 'Book a Free Assessment',
  },

  // ─── Agencies & Creative ──────────────────────────────────────────────────
  'marketing agency': {
    headline: 'Marketing That Actually Moves Needles.',
    subheadline: 'Data-driven campaigns. Measurable growth.',
    problem: "Most marketing spend produces noise, not results.",
    agitate: "Without a strategy grounded in data, you're guessing with your budget.",
    solution: 'We combine creative insight with rigorous analytics to drive real revenue.',
    services: ['Brand Strategy', 'Paid Advertising', 'SEO & Content', 'Social Media'],
    cta: 'Get a Free Audit',
  },
  'web agency': {
    headline: 'Websites That Win Business.',
    subheadline: 'Beautiful design. Engineered to convert.',
    problem: "Your website is often the first impression — and it's costing you clients.",
    agitate: 'Slow, outdated, or confusing sites send visitors directly to your competitors.',
    solution: 'We build fast, conversion-focused websites that work as hard as you do.',
    services: ['Web Design', 'Development', 'E-Commerce', 'Maintenance'],
    cta: 'Get a Free Quote',
  },
  photography: {
    headline: 'Moments Made Permanent.',
    subheadline: 'Professional photography that tells your story.',
    problem: 'Special moments disappear in blurry, poorly lit memories.',
    agitate: "Amateur photos from a phone don't do justice to what truly matters.",
    solution: 'We capture authentic emotion with technical mastery and artistic vision.',
    services: ['Weddings', 'Portraits', 'Commercial', 'Events'],
    cta: 'Check Availability',
  },
  videography: {
    headline: 'Stories Worth Watching.',
    subheadline: 'Cinematic video production for brands and events.',
    problem: "Static content no longer captures the attention your brand deserves.",
    agitate: 'Poor video quality undermines even the strongest message.',
    solution: 'We produce cinematic content that stops the scroll and starts the conversation.',
    services: ['Brand Films', 'Event Coverage', 'Social Content', 'Drone Footage'],
    cta: 'Start Your Project',
  },

  // ─── Real Estate & Home ───────────────────────────────────────────────────
  'real estate': {
    headline: 'Find the Home You Deserve.',
    subheadline: 'Expert guidance through every step of your property journey.',
    problem: 'Buying or selling property is one of the most stressful decisions in life.',
    agitate: 'A single wrong move can cost you tens of thousands of dollars.',
    solution: 'Our agents bring local expertise and personal dedication to every deal.',
    services: ['Residential Sales', 'Property Management', 'Investment Advisory', 'Rentals'],
    cta: 'Book a Valuation',
  },
  electrician: {
    headline: 'Safe. Certified. On Time.',
    subheadline: 'Licensed electrical work done right the first time.',
    problem: 'Electrical faults are invisible until they become dangerous or expensive.',
    agitate: 'Unlicensed work creates liability and puts your family at risk.',
    solution: 'Our certified electricians fix it properly, safely, and to code.',
    services: ['Residential Wiring', 'Commercial Fit-Out', 'Fault Finding', 'Switchboard Upgrades'],
    cta: 'Get a Free Quote',
  },
  plumber: {
    headline: 'No Leaks. No Stress. No Surprises.',
    subheadline: 'Licensed plumbing, fast response, fair pricing.',
    problem: "A small drip today becomes a flood tomorrow.",
    agitate: "Waiting on a slow plumber while your bathroom fills with water is a nightmare.",
    solution: 'We respond fast, diagnose accurately, and fix it right — guaranteed.',
    services: ['Emergency Call-Out', 'Pipe Repair', 'Hot Water Systems', 'Bathroom Renovations'],
    cta: 'Call Us Now',
  },
  landscaper: {
    headline: 'Your Outdoor Space, Transformed.',
    subheadline: 'Professional landscaping for homes and businesses.',
    problem: "An untidy garden reduces your home's value and your enjoyment of it.",
    agitate: "DIY landscaping rarely delivers the finish you imagined.",
    solution: 'Our team designs and maintains outdoor spaces that look stunning year-round.',
    services: ['Garden Design', 'Lawn Care', 'Tree Services', 'Irrigation Systems'],
    cta: 'Get a Free Consultation',
  },
  cleaning: {
    headline: 'Spotless. Every Time.',
    subheadline: 'Reliable cleaning services for homes and businesses.',
    problem: "Maintaining a clean space takes time you simply don't have.",
    agitate: 'Inconsistent cleaners leave you re-cleaning instead of relaxing.',
    solution: 'Vetted, insured professionals who follow a thorough checklist — every visit.',
    services: ['Residential Cleaning', 'Commercial Cleaning', 'End of Tenancy', 'Deep Clean'],
    cta: 'Get a Free Quote',
  },

  // ─── Events & Lifestyle ───────────────────────────────────────────────────
  'event planner': {
    headline: 'Events That Leave an Impression.',
    subheadline: 'Flawless coordination from concept to clean-up.',
    problem: 'Planning a major event is a full-time job on top of your full-time job.',
    agitate: 'Vendor chaos, timeline slippage, and hidden costs ruin the experience.',
    solution: 'We manage every detail so you can be present and enjoy your own event.',
    services: ['Corporate Events', 'Weddings', 'Product Launches', 'Private Parties'],
    cta: 'Start Planning',
  },
  'wedding planner': {
    headline: 'Your Perfect Day. Expertly Planned.',
    subheadline: 'Bespoke wedding planning and coordination.',
    problem: 'Wedding planning is the most stressful logistical challenge most couples ever face.',
    agitate: 'One vendor mistake or timeline gap can unravel the entire day.',
    solution: "Our planners have managed hundreds of weddings — we handle every detail so you don't have to.",
    services: ['Full Planning', 'Day Coordination', 'Venue Sourcing', 'Floral & Styling'],
    cta: 'Book a Free Consultation',
  },

  // ─── Finance ──────────────────────────────────────────────────────────────
  insurance: {
    headline: 'Protected. No Matter What Happens.',
    subheadline: 'Insurance solutions tailored to your life and business.',
    problem: 'Most people only realise they were underinsured after a claim.',
    agitate: 'Off-the-shelf policies leave gaps that leave you exposed when it matters most.',
    solution: 'We assess your real risk and build cover that actually protects you.',
    services: ['Life Insurance', 'Business Insurance', 'Home & Contents', 'Health Cover'],
    cta: 'Get Your Free Quote',
  },
  mortgage: {
    headline: 'Your Best Rate. Guaranteed.',
    subheadline: 'Expert mortgage broking across all major lenders.',
    problem: "Choosing the wrong mortgage costs you tens of thousands over the loan's life.",
    agitate: "Lenders don't work for you — they work for themselves.",
    solution: 'We shop the entire market and negotiate on your behalf to find your best deal.',
    services: ['Home Loans', 'Investment Loans', 'Refinancing', 'Commercial Finance'],
    cta: 'Get Pre-Approved',
  },

  // ─── Retail & E-Commerce ──────────────────────────────────────────────────
  retail: {
    headline: 'Quality You Can Touch.',
    subheadline: 'Curated products. Expert service. Real value.',
    problem: "Online shopping is convenient but you can't trust what you can't see.",
    agitate: 'Cheap imitations and misleading product photos waste your money and time.',
    solution: "We curate only what we'd buy ourselves — quality guaranteed.",
    services: ['In-Store Shopping', 'Online Orders', 'Gift Wrapping', 'Loyalty Rewards'],
    cta: 'Shop Now',
  },
  fashion: {
    headline: 'Style That Speaks for You.',
    subheadline: 'Curated fashion for every occasion.',
    problem: "Fast fashion has trained us to accept poor quality and generic style.",
    agitate: "Wearing something that doesn't feel like you drains your confidence.",
    solution: 'We curate timeless, high-quality pieces that express your authentic self.',
    services: ['Women\'s Collection', 'Men\'s Collection', 'Accessories', 'Personal Styling'],
    cta: 'Shop the Collection',
  },

  // ─── Technology ───────────────────────────────────────────────────────────
  'software agency': {
    headline: 'Software That Scales With You.',
    subheadline: 'Custom development for startups and enterprises.',
    problem: 'Off-the-shelf software never quite fits your unique business requirements.',
    agitate: "Workarounds and manual processes drain your team's time and morale.",
    solution: 'We build exactly what you need — on time, on budget, and built to last.',
    services: ['Web Applications', 'Mobile Apps', 'API Development', 'Technical Consulting'],
    cta: 'Start a Project',
  },
  'it support': {
    headline: 'Tech Problems Solved. Fast.',
    subheadline: 'Managed IT services for small and medium businesses.',
    problem: "Every minute of downtime costs your business real money.",
    agitate: "Reactive tech support means you're always playing catch-up.",
    solution: 'We monitor your systems proactively and fix issues before they impact your business.',
    services: ['Managed IT', 'Cybersecurity', 'Cloud Migration', '24/7 Help Desk'],
    cta: 'Get a Free IT Audit',
  },

  // ─── Default ──────────────────────────────────────────────────────────────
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

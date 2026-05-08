# Website Builder Engine — Idea Document
*Captured: 2026-05-07*

---

## Core Idea

A universal website generation system that accepts any combination of inputs (screenshot, URL, video, brand assets, vibe words, text description, business type, animation references, or any mix) and produces a complete, deployed, inline-editable website. Users never make design decisions — the engine decides automatically.

Two parallel delivery tracks, both living inside `D:\website-builder-engine`:

---

## Track 1: Standalone SaaS Product

### What It Is
A standard SaaS website (like Durable or Framer AI, but with cinematic output quality). Users go to a URL, fill a single form with their inputs, Claude generates the website, they edit inline, connect their Vercel account, and deploy.

### User Journey
1. Land on product website
2. Fill single input form (any combination of the 10 input types)
3. Claude generates complete website
4. Preview appears in browser
5. Click pencil icon → enter inline edit mode
6. Click any text, color, image, or font to change it (DOM mutation — no re-generation)
7. Connect Vercel account
8. Hit Deploy → `document.documentElement.outerHTML` serialized and sent to Vercel API
9. Live website at their Vercel URL — done, leave

### Key Architecture Decisions
- **Sessionless** — no user accounts, no login, no database
- **User owns deployment** — users connect their own Vercel account; nothing hosted on the product's infrastructure long-term
- **DOM-mutation editing** — inline edits change the live DOM directly; deploy sends the serialized HTML as-is
- **No re-generation on deploy** — what you see is what gets deployed; major redesigns = new session
- **No state stored server-side** — all session state lives in-browser

### Style Modes (v1 — 3 only)
1. **Standard** — clean, professional, medical/clinic defaults, basic GSAP scroll triggers
2. **Cinematic** — grain overlay, ambient orbs, letter-split headlines, magnetic buttons, 3-module GSAP
3. **Neo-Brutalist** — newsprint aesthetic, CSS-only, heavy borders, masthead strip, no GSAP

*Video-Hero and Editorial modes deferred to v2.*

### Inline Editing Capabilities
- Text (all headlines, copy, CTAs)
- Colors (primary, accent, background, text — via color picker)
- Images (click image → upload replacement)
- Fonts (dropdown → Google Fonts)

### Animation Slot System (Standard + Cinematic only)
- Slot 1 — Hero (one of: text-mask, sticky-stack, zoom-parallax, curtain-reveal, color-shift)
- Slot 2 — Body (one of: sticky-cards, split-scroll, svg-draw, typewriter)
- Slot 3 — Ambient (one of: mesh-gradient, kinetic-marquee, glitch-effect, text-scramble)
- Slot 4 — Micro (always: magnetic buttons + spotlight-border + odometer on stats)

### Features Cut for v1
- Autonomous optimization engine
- A/B testing
- Runtime personalization (device/referral/geo adaptation)
- Design memory system
- Style Genome JSON (weighted float system — over-engineered)
- Separate AI agents per design discipline (Brand Strategist, Art Director, Motion Director, etc.) — fold into one well-prompted Claude call
- Conversational redesign ("make it more luxurious")
- Version history / undo-redo
- Video-Hero and Editorial modes

### Tech Stack
| Layer | Choice | Reason |
|---|---|---|
| Frontend (editor UI) | Next.js 14 App Router + Tailwind | Standard SaaS shell |
| Website output | Vanilla HTML + CSS + GSAP | No build tools, deploys anywhere |
| AI generation | Anthropic SDK, claude-sonnet-4-6 | Prompt caching on style templates |
| Image uploads | Cloudinary or Uploadthing | Asset handling for inline image swap |
| Deployment | Vercel API | Programmatic deploy to user's account |
| Auth | None (sessionless) | Zero complexity for v1 |
| Database | None (localStorage only) | Sessionless, nothing to persist |
| Image storage | Vercel Blob | Already in Vercel ecosystem, one API, pay-as-you-go, Blob URL goes straight into generated HTML |
| Vercel OAuth | Next.js API route `/api/vercel/callback` + httpOnly cookie | No separate server; cookie expires on browser close — no DB needed |

---

## Track 2: Claude Code Skill + Agent System

### What It Is
A skill that lives inside Claude Code. User runs a slash command, an agent asks follow-up questions conversationally, generates the website locally, opens a visual browser preview, and the user edits inline in the browser. Deploy via Vercel CLI.

### Location
All files live inside `D:\website-builder-engine` alongside Track 1.

### User Journey
1. User runs `/build-website` inside Claude Code
2. Agent asks follow-up questions one at a time (business name, vibe, inputs available, etc.)
3. Agent classifies inputs → picks style mode → selects animation slots → generates copy
4. Assembler agent writes `index.html` to local project directory
5. Claude Code starts local server → opens browser preview
6. User edits inline (same HTML edit layer as Track 1 — click pencil, edit, done)
7. User says "deploy" → Claude Code runs `vercel --prod`
8. Live website at Vercel URL

### Agent Architecture (3 agents)
1. **input-analyzer** — classify signals (A/B/C/D/E), resolve conflicts, output InputBundle
2. **design-director** — pick style mode, select GSAP modules for slots, generate CSS :root tokens, pick font pairing
3. **assembler** — write final `index.html` section by section using mode templates + PAS copy framework

### Slash Command
`/build-website` — entry point. Triggers input-analyzer agent. Agent asks:
- What's your business name?
- What inputs do you have? (screenshot / URL / vibe words / brand colors / video / just describe it)
- Collects answers one at a time, then hands off to design-director

### Style Modes (all 5 available — agents read markdown templates directly)
1. Standard
2. Cinematic
3. Video-Hero
4. Neo-Brutalist
5. Editorial

### Inline Editing in Track 2
Same HTML edit layer embedded in the generated `index.html` — pencil icon, contenteditable mode, color picker, font selector. User edits in the browser preview window. No separate admin panel.

### Features Cut
- No UI shell (Claude Code IS the UI)
- No Vercel API integration (user runs CLI or Claude runs `vercel --prod` via Bash)
- No personalization, telemetry, or optimization loop
- No auth, no database, no server

### Tech Stack
| Layer | Choice |
|---|---|
| Output | Vanilla HTML + CSS + GSAP (single `index.html`) |
| Agent runtime | Claude Code agents (markdown skill files) |
| Local preview | `npx serve` or `python -m http.server` via Bash |
| Deploy | `vercel --prod` via Bash |
| Slash command | `.claude/commands/build-website.md` |
| Browser preview | `npx serve` port 3456 + `start http://localhost:3456` (Windows) |

---

## Shared Between Both Tracks

### Input System (10 types → 5 signals)
| Input | Signal |
|---|---|
| Screenshot / style image | A — Visual |
| URL | B — Research |
| Brand assets (logo, hex, fonts) | C — Assets |
| Video / Motionies URL | D — Motion |
| Vibe words / text description / business type | E — Semantic |

**Conflict resolution priority:** Brand Assets (C) > Screenshot (A) > Vibe Words (E) > URL (B) > Business Type defaults

### Generation Logic (shared)
- Vibe word → mode lookup table
- Mode → CSS :root contract + animation slots
- Business type → PAS copy framework fills all sections
- WhatsApp floating button always included
- SEO LocalBusiness JSON-LD always included
- Section order fixed: nav → hero → services → stats → testimonials → booking → footer

### Inline Edit Layer (shared HTML component)
Same edit UI embedded in the generated HTML for both tracks:
- Pencil icon toggle (top-right, fixed position)
- Click text → contenteditable
- Click color swatch → color picker (updates CSS :root variables across entire site)
- Click image → file upload dialog
- Click font label → Google Fonts dropdown
- No animation tweaker in v1

---

## Resolved Decisions

| Question | Decision |
|---|---|
| Vercel OAuth without a backend | Next.js API route `/api/vercel/callback` handles handshake; token stored in `httpOnly` cookie for session duration; no DB |
| Image persistence | Vercel Blob — one API, pay-as-you-go, Blob URL embeds directly into generated HTML |
| Track 2 browser preview | `npx serve` on port 3456; Claude Code opens with `start http://localhost:3456` via Bash (Windows) |
| Motionies integration | Motion graphics inspiration platform. Primary path = pre-built GSAP template library. If Motionies URL provided: WebFetch → extract timing/easing/transform → map to GSAP equivalent. If fetch fails, silently fall back to vibe-word GSAP selection. Never a hard dependency. |

---

## What This Is Not
- Not a template picker
- Not a drag-and-drop builder
- Not a static AI generator with no editing
- Not a product that stores user data
- Not a product that hosts websites itself

---
name: build-website
description: Generate a complete website from any input combination. Asks a few questions, then runs 3 agents to produce a deployable index.html.
---

# /build-website

## What This Does
Generates a complete, production-ready website as a single `index.html` file.
Works with any combination of inputs: text description, vibe words, business type, brand colors, reference URLs, screenshot, logo, or video reference.

## How to Use

Just run `/build-website` and describe what you want. Examples:
- `/build-website` → I'll ask you a few questions
- `/build-website A luxury restaurant called Maison Laurent, dark and cinematic` → I'll skip the questions and generate immediately
- `/build-website gym, minimal, black and white, bold typography` → I'll classify and generate

## Pipeline

This command runs 3 agents in sequence:
1. **input-analyzer** — Classifies your inputs into signals, resolves conflicts, outputs InputBundle
2. **design-director** — Makes all design decisions (style mode, animations, CSS tokens, fonts)
3. **assembler** — Writes the final index.html to disk and launches a local preview

## Entry Point Instructions

When this command is invoked:

1. **Greet the user:**
   "I'll build your website. Give me your inputs — any combination works: business type, description, vibe words, brand color, reference URL, screenshot, or just start talking."

2. **Check if input was provided with the command:**
   - If the user typed additional text after `/build-website`, treat it as initial input and pass directly to `input-analyzer`
   - If no input provided, show the input options and wait for user response

3. **Input options to present (if no input given):**
   ```
   What do you have? (any/all of these work):

   📝 Business description — "Upscale French restaurant in NYC"
   🎨 Vibe words — "luxury, dark, cinematic, elegant"
   🏢 Business type — "restaurant / gym / law firm / salon / ..."
   🔗 Reference URL — "https://example.com"
   🎨 Brand color — "#d4af37" or describe the color
   🖋 Font preference — "Playfair Display" or "serif/sans-serif"
   📸 Screenshot — paste file path or drag-and-drop
   ```

4. **Once input is received, invoke input-analyzer:**
   ```
   @input-analyzer
   User inputs: {all collected inputs}
   Task: Classify these inputs into signals A–E, apply conflict resolution, and output an InputBundle JSON block.
   ```

5. **The pipeline will complete automatically:**
   - input-analyzer → outputs InputBundle → passes to design-director
   - design-director → outputs DesignSpec → passes to assembler
   - assembler → writes index.html → launches preview at http://localhost:3456

## After Generation

The `index.html` is ready. To deploy:
- **Vercel**: Run `vercel --prod` in the terminal (the assembler will offer this)
- **Other**: Upload `index.html` to any static host (Netlify Drop, GitHub Pages, etc.)

## Notes
- No npm install needed — the output uses CDN scripts only
- No accounts required for generation — just local Claude Code
- For Vercel deployment, run `vercel login` first if not already logged in
- The generated site includes inline editing (pencil icon toggle) even in Track 2

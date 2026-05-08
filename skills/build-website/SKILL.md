---
name: build-website
description: Website generation skill for Track 2 Claude Code deployment. Provides /build-website command and 3-agent pipeline (input-analyzer, design-director, assembler) that produces a single deployable index.html from any combination of inputs.
---

# Build Website Skill

## Overview
This skill enables the `/build-website` slash command in Claude Code.

## Usage
```
/build-website [optional: initial description]
```

## Agents
- `agents/input-analyzer.md` — Input classification
- `agents/design-director.md` — Design decisions
- `agents/assembler.md` — HTML generation

## Output
- `index.html` — Complete website file in the current directory
- Preview: `http://localhost:3456` (launched automatically)
- Deploy: `vercel --prod`

## Input Types Accepted
Any combination of: business type, description, vibe words, brand color, font, reference URL, screenshot, logo file, video URL.

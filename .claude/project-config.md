# Project Configuration

## Skill Library
Path: D:\claude_kit

## Selected Skills

### Core / Meta
- `.kit\skills\core\karpathy-principles\SKILL.md`
- `.kit\skills\core\self-checking-workflow\SKILL.md`
- `.kit\skills\core\iterative-refinement\SKILL.md`
- `.kit\skills\core\claude-md-routing\SKILL.md`
- `.kit\skills\core\aios-onboard\SKILL.md`
- `.kit\skills\core\aios-audit\SKILL.md`
- `.kit\skills\core\aios-level-up\SKILL.md`
- `.kit\skills\core\aios-cadence\SKILL.md`
- `.kit\skills\core\aios-connect\SKILL.md`

### AI Platform
- `.kit\skills\ai-platform\api-vs-mcp-decision\SKILL.md`
- `.kit\skills\ai-platform\claude-developer-platform\SKILL.md`

### Frontend Framework
- `.kit\skills\frameworks-frontend\nextjs-app-router-patterns\SKILL.md`

### UI & Design
- `.kit\skills\ui-design\design-from-screenshot\SKILL.md`

### Development
- `.kit\skills\development\build-website-web-app\SKILL.md`
- `.kit\skills\development\code-writing-software-development\SKILL.md`

### DevOps
- `.kit\skills\devops\terminal-cli-devops\SKILL.md`

### Studio
- `.kit\skills\_studio\batch-tasks\SKILL.md`

### Agent Orchestration
- `.kit\skills\agents-orchestration\model-selection\SKILL.md`

## Selected Agents

### Board
- `.kit\agents\board\company-coo.md`

### Software Company
- `.kit\agents\software-company\software-cto.md`
- `.kit\agents\software-company\engineering\architect.md`
- `.kit\agents\software-company\engineering\planner.md`
- `.kit\agents\software-company\engineering\web-frontend-expert.md`
- `.kit\agents\software-company\engineering\web-backend-expert.md`
- `.kit\agents\software-company\engineering\software-developer-expert.md`
- `.kit\agents\software-company\ai\ai-platform-expert.md`
- `.kit\agents\software-company\qa\test-expert.md`
- `.kit\agents\software-company\qa\security-reviewer.md`
- `.kit\agents\software-company\design\ui-design-expert.md`

## Selected Commands
- `.kit\commands\core\task-handoff.md`
- `.kit\commands\core\wrapup.md`
- `.kit\commands\core\learn.md`
- `.kit\commands\development\code-review.md`
- `.kit\commands\development\verify.md`
- `.kit\commands\testing-quality\tdd.md`

## Rules Active
- `.kit\rules\common\agents.md`
- `.kit\rules\common\coding-style.md`
- `.kit\rules\common\development-workflow.md`
- `.kit\rules\common\git-workflow.md`
- `.kit\rules\common\hooks.md`
- `.kit\rules\common\patterns.md`
- `.kit\rules\common\performance.md`
- `.kit\rules\common\security.md`
- `.kit\rules\common\testing.md`
- `.kit\rules\common\token-cost.md`

## Stack
- **Frontend (editor UI)**: Next.js 14 App Router + Tailwind CSS + TypeScript
- **Website output**: Vanilla HTML + CSS + GSAP (single index.html)
- **AI generation**: Anthropic SDK, claude-sonnet-4-6, prompt caching on style templates
- **Image uploads**: Vercel Blob
- **Deployment**: Vercel API (to user's own account via Vercel OAuth)
- **Auth**: None (sessionless)
- **Database**: None (localStorage only)
- **Vercel OAuth**: `/api/vercel/callback` + httpOnly cookie
- **Track 2 runtime**: Claude Code agents (markdown skill files)
- **Track 2 preview**: `npx serve` port 3456
- **Track 2 deploy**: `vercel --prod` via Bash

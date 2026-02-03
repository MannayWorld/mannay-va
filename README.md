# create-claude-agency

Scaffold the complete **Claude Code Dev Agency** setup for any project. One command generates 58+ files: CLAUDE.md, skill agents, 18 slash commands, compressed docs, compound learning scripts, memory system, hooks, rules, launchd automation, and more.

Built on the best practices from [Vercel's AGENTS.md evals](https://vercel.com/blog/agents-md), [Boris Cherny's Claude Code tips](https://x.com/nicoritschel/status/1882176165076164942), and [Ryan Carson's compound learning loop](https://x.com/rlogancarson).

## How It Works

```
┌─────────────────────────────────────────────────────────────────────┐
│                         create-claude-agency                        │
│                                                                     │
│   CLI (commander + inquirer)                                        │
│     │                                                               │
│     ├── parseCliArgs()           Parse flags                        │
│     ├── detectFramework()        Auto-detect from project files     │
│     ├── promptForOptions()       Interactive prompts (if needed)    │
│     │                                                               │
│     └── scaffold(options)        Orchestrator                       │
│           │                                                         │
│           ├── getPreset(name)          Load framework config        │
│           ├── resolveSelectedDocs()    Pick docs for sub-choices    │
│           │                                                         │
│           ├── generateClaudeMd()       CLAUDE.md                    │
│           ├── generateRules()          .claude/rules/               │
│           ├── generateMemory()         Memory system + diagrams     │
│           ├── generateCommands()       6 project commands           │
│           ├── generateHooks()          .claude/settings.json        │
│           ├── generateScripts()        Compound learning scripts    │
│           ├── generateLaunchd()        macOS plists                 │
│           ├── generateDocs()           .claude-docs/ (compressed)   │
│           ├── generateLocalMd()        CLAUDE.local.md              │
│           ├── generateReviewCommand()  /review + 2 reviewer agents  │
│           ├── generateTasks()          Task system + /next + /batch │
│           ├── generateSkills()         7 skill commands             │
│           ├── generateSkillAgents()    4 skill agents               │
│           ├── generateMetaCommands()   /add-skill + /compress-docs  │
│           └── updateGitignore()        Append Claude entries        │
└─────────────────────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# Run directly with npx
npx create-claude-agency -p nextjs -n my-app -d ./my-app

# Or install globally
npm install -g create-claude-agency
create-claude-agency -p nextjs -n my-app -d ./my-app
```

## Supported Frameworks

| Framework | Preset | Compressed Docs |
|-----------|--------|-----------------|
| Next.js (App Router) | `nextjs` | Up to 8 (NestJS, Drizzle, TanStack Query, Zustand, MSW, etc.) |
| React (Vite/CRA) | `react` | Up to 5 (BFF, MSW, TanStack Query, Vitest, Zustand) |

Sub-choices during setup let you pick your state management (`zustand` / `none`), backend (`nestjs` / `none`), and ORM (`drizzle` / `none`). Only the docs you need are included.

## Usage

### Interactive Mode

```bash
create-claude-agency
```

You'll be asked for:
1. Target directory
2. Project name
3. Preset selection (auto-detect or manual)
4. Sub-choices (state management, backend, ORM)
5. Feature toggles (hooks, compound scripts, launchd)

### Non-Interactive Mode

```bash
create-claude-agency \
  --preset nextjs \
  --name my-app \
  --dir ./my-app \
  --state-management zustand \
  --backend nestjs \
  --orm drizzle \
  --launchd
```

### Auto-Detection

```bash
cd ./my-existing-project
create-claude-agency --detect
```

### Dry Run

```bash
create-claude-agency --preset nextjs --dry-run
```

### CLI Flags

| Flag | Description | Default |
|------|-------------|---------|
| `-p, --preset <name>` | Framework preset (`nextjs`, `react`) | _(interactive)_ |
| `-n, --name <name>` | Project name | Directory basename |
| `-d, --dir <path>` | Target directory | `.` |
| `--detect` | Auto-detect framework from project files | `false` |
| `--state-management <choice>` | State lib (`zustand`, `none`) | _(interactive)_ |
| `--backend <choice>` | Backend framework (`nestjs`, `none`) | _(interactive)_ |
| `--orm <choice>` | ORM (`drizzle`, `none`) | _(interactive)_ |
| `--no-hooks` | Skip `.claude/settings.json` hooks | _(included)_ |
| `--no-scripts` | Skip compound learning scripts | _(included)_ |
| `--no-compound` | Skip compound scripts and launchd | _(included)_ |
| `--launchd` | Include macOS launchd plists | `false` |
| `--dry-run` | Preview without writing files | `false` |
| `--force` | Overwrite existing files | `false` |

## What It Generates

A full scaffold for Next.js with all options produces **58 files** across **21 directories**:

```
your-project/
├── CLAUDE.md                              # Behavioral config (<200 lines)
├── CLAUDE.local.md                        # Personal preferences (gitignored)
├── .gitignore                             # Updated with Claude-specific entries
│
├── .claude/
│   ├── agents/                            # 6 specialist agents
│   │   ├── architect-reviewer.md          #   Senior architecture reviewer
│   │   ├── code-reviewer.md              #   Senior code reviewer
│   │   ├── frontend-developer.md          #   React/Tailwind/a11y specialist
│   │   ├── backend-architect.md           #   API/DB/microservices specialist
│   │   ├── file-documenter.md             #   Per-file JSON documentation
│   │   └── test-writer.md                 #   Unit test generation
│   │
│   ├── commands/                          # 18 slash commands
│   │   │
│   │   │ # ── Project Commands (6) ──
│   │   ├── commit.md                      #   Conventional commits
│   │   ├── pr.md                          #   Pull request with session summary
│   │   ├── prd.md                         #   Product Requirements Document
│   │   ├── progress.md                    #   Visual ASCII progress bar
│   │   ├── retro.md                       #   Git-based retrospective
│   │   ├── init-diagrams.md               #   Generate Mermaid architecture diagrams
│   │   │
│   │   │ # ── Skill Commands (7) ──
│   │   ├── spec.md                        #   Product spec via collaborative interview
│   │   ├── task.md                        #   Break specs into parallel sessions
│   │   ├── test.md                        #   Auto-detect and run test pipeline
│   │   ├── doc.md                         #   Per-file JSON documentation
│   │   ├── summary.md                     #   Synthesize docs into HTML narrative
│   │   ├── autopilot.md                   #   Full autonomous mode
│   │   ├── browser.md                     #   Playwright browser automation
│   │   │
│   │   │ # ── Task Commands (2) ──
│   │   ├── next.md                        #   Task navigator + agent dispatch
│   │   ├── batch.md                       #   Parallel session executor
│   │   │
│   │   │ # ── Meta Commands (2) ──
│   │   ├── add-skill.md                   #   Add new skills dynamically
│   │   ├── compress-docs.md               #   Compress docs to agent format
│   │   │
│   │   │ # ── Review (1) ──
│   │   └── review.md                      #   Multi-agent P0-P2 code review
│   │
│   ├── rules/                             # Path-scoped absolute rules
│   │   ├── api-security.md                #   OWASP rules for API files
│   │   └── frontend-patterns.md           #   React/Next.js patterns
│   │
│   ├── memory/                            # Persistent context across sessions
│   │   ├── summaries.md                   #   Session summaries
│   │   ├── decisions.md                   #   Architecture decisions (ADR format)
│   │   ├── tasks.json                     #   Feature tracking
│   │   ├── session-log.txt                #   Append-only session log
│   │   └── diagrams/                      #   Mermaid architecture diagrams
│   │       └── .gitkeep
│   │
│   ├── tasks/
│   │   └── tasks.json                     #   Session/task graph for /next and /batch
│   │
│   ├── specs/                             #   Product specs from /spec
│   ├── docs/files/                        #   Per-file JSON docs from /doc
│   ├── summaries/                         #   HTML narratives from /summary
│   ├── plans/                             #   Implementation plans
│   ├── reviews/                           #   Review reports from /review
│   ├── settings.json                      #   Hooks (pre/post tool, notification)
│   ├── temp/                              #   Sub-agent reports
│   └── logs/                              #   Automation logs
│
├── .claude-docs/                          # Compressed framework docs (~8KB each)
│   ├── nextjs-patterns.md
│   ├── zustand-state.md
│   ├── nestjs-architecture.md
│   ├── drizzle-repository.md
│   ├── msw-mocking.md
│   ├── vitest-testing.md
│   ├── tanstack-query.md
│   └── testcontainers.md
│
├── scripts/
│   ├── compound/
│   │   ├── daily-review.sh                # Nightly — extract learnings
│   │   └── auto-compound.sh               # Nightly — implement next priority
│   └── hooks/
│       └── post-commit.sh                 # Auto-update docs/memory/diagrams
│
├── launchd/                               # macOS scheduled automation (optional)
│   ├── com.<user>.claude.compound-review.plist
│   ├── com.<user>.claude.auto-compound.plist
│   └── com.<user>.claude.caffeinate.plist
│
└── reports/                               # Prioritized reports for compound loop
```

## The Workflow

The generated commands form a complete development pipeline. There are two tracks:

### Track 1: Full Pipeline (for new features)

```
┌─────────┐    ┌─────────┐    ┌──────────────────┐    ┌───────────┐
│  /prd    │───>│  /spec   │───>│      /task        │───>│   /next   │
│  Define  │    │  Detail  │    │  Break into       │    │  Pick &   │
│  PRD     │    │  spec    │    │  parallel sessions │    │  implement│
└─────────┘    └─────────┘    └──────────────────┘    └─────┬─────┘
                                                            │
                                 ┌──────────────────────────┘
                                 │
                    ┌────────────v────────────┐
                    │  Per-task loop:          │
                    │                          │
                    │  /next S1-T3             │
                    │    │                     │
                    │    ├── Dispatch to agent  │
                    │    │   (frontend-dev or   │
                    │    │    backend-architect) │
                    │    ├── Implement          │
                    │    ├── Verify done_when   │
                    │    └── /commit            │
                    │                          │
                    │  /next  (pick next task) │
                    └────────────┬─────────────┘
                                 │
                    ┌────────────v────────────┐
                    │  When all tasks done:    │
                    │                          │
                    │  /review → /pr → /retro  │
                    └─────────────────────────┘
```

### Track 2: Parallel Execution (for speed)

```
/task breaks spec into independent sessions:

  Session S1: User Management  ──┐
  Session S2: Notifications    ──┼──> /next batch ──> parallel sub-agents
  Session S3: Settings         ──┘

Each session runs in its own Claude instance (via git worktrees).
Tasks within a session respect dependency order.
Sessions run in parallel when they have no cross-dependencies.
```

### Track 3: Full Autonomous Mode

```
/autopilot — runs the entire pipeline unattended:

  /spec → /task → /next (loop) → /review → /doc all → /summary
```

### All 18 Commands at a Glance

| Command | Purpose |
|---------|---------|
| **Project** | |
| `/prd` | Generate Product Requirements Document |
| `/commit` | Conventional commit scoped to current task |
| `/pr` | Pull request with session summary |
| `/progress` | Visual ASCII progress bar (sessions/tasks) |
| `/retro` | Git-based retrospective with patterns analysis |
| `/init-diagrams` | Generate Mermaid architecture diagrams from code |
| **Skills** | |
| `/spec` | Product spec via collaborative interview + web research |
| `/task` | Break specs into parallelizable sessions/tasks |
| `/test` | Auto-detect test framework, run pipeline, write tests |
| `/doc` | Per-file JSON documentation (intent, gotchas, bugs) |
| `/summary` | Synthesize per-file docs into HTML narrative |
| `/autopilot` | Full autonomous mode (entire pipeline unattended) |
| `/browser` | Playwright browser automation (test/screenshot/crawl) |
| **Tasks** | |
| `/next` | Task navigator — show, implement, or browse sessions |
| `/batch` | Parallel session executor with auto-scaling |
| **Meta** | |
| `/add-skill` | Add new knowledge or workflow skills dynamically |
| `/compress-docs` | Compress docs into ~8KB agent-optimized format |
| **Review** | |
| `/review` | Multi-agent P0-P2 code review with wave-based fixes |

### Agent Dispatch

When `/next` implements a task, it dispatches to the right specialist agent based on the task's `type` field:

```
┌──────────────────────────────────────────────────┐
│  /next S1-T3                                     │
│                                                  │
│  Task type: "frontend"                           │
│    └──> .claude/agents/frontend-developer.md     │
│                                                  │
│  Task type: "backend"                            │
│    └──> .claude/agents/backend-architect.md       │
│                                                  │
│  Task type: other                                │
│    └──> Uses task description directly            │
│                                                  │
│  /review dispatches to both reviewers:           │
│    └──> architect-reviewer.md + code-reviewer.md │
└──────────────────────────────────────────────────┘
```

## Memory System

Claude maintains persistent context across sessions through the memory system:

```
.claude/memory/
├── summaries.md          Session summaries (append after each chunk)
├── decisions.md          Architecture decisions in ADR format
├── tasks.json            Feature tracking with pass/fail
├── session-log.txt       Append-only timestamped log
└── diagrams/             Mermaid flowcharts (auto-maintained)
    ├── auth-flow.md      Created by /init-diagrams or during work
    └── data-flow.md      Updated when related code changes
```

**How it works:**
1. Claude reads `summaries.md` and `decisions.md` at session start (knows history)
2. Claude reads `diagrams/` to understand system architecture visually
3. During work, Claude updates task state in `.claude/tasks/tasks.json`
4. At session end, Claude appends to summaries and session-log
5. When code changes affect documented flows, Claude updates the relevant diagram

The `CLAUDE.md` Memory Protocol section instructs Claude to maintain these files automatically.

## Compressed Docs (.claude-docs/)

Framework documentation is compressed into ~8KB pipe-delimited files following the [Vercel AGENTS.md format](https://vercel.com/blog/agents-md). This format achieved **100% pass rate** in Vercel's evals (vs 53% for skill-based approaches).

```
.claude-docs/
├── nextjs-patterns.md        # Next.js App Router, Server Components, etc.
├── zustand-state.md          # Zustand store patterns
├── nestjs-architecture.md    # NestJS modules, controllers, providers
├── drizzle-repository.md     # Drizzle ORM repository pattern
├── msw-mocking.md            # MSW handlers for testing
├── vitest-testing.md         # Vitest patterns and utilities
├── tanstack-query.md         # TanStack Query hooks and caching
└── testcontainers.md         # Testcontainers for integration tests
```

CLAUDE.md references these via a docs index:
```
|root: ./.claude-docs
|nextjs-patterns.md,zustand-state.md,nestjs-architecture.md,...
```

Use `/add-skill --docs <url>` to add new compressed docs, or `/compress-docs` to compress any documentation source.

## Compound Learning Loop

The generated scripts enable a nightly automation cycle:

| Time | Script | Purpose |
|------|--------|---------|
| 10:30 PM | `daily-review.sh` | Reviews day's Claude threads, extracts learnings, updates CLAUDE.md |
| 11:00 PM | `auto-compound.sh` | Pulls fresh learnings, picks top priority from reports, implements, opens PR |

The agent gets smarter every night because it reads its own updated CLAUDE.md before each run.

### Post-Commit Automation

`scripts/hooks/post-commit.sh` spawns a background Claude agent on every commit to:
- Update docs affected by changed files
- Append to `.claude/memory/summaries.md`
- Update Mermaid diagrams if relevant code changed
- Update CHANGELOG.md for user-facing changes

Install it: `cp scripts/hooks/post-commit.sh .git/hooks/post-commit`

## Preset System

Each framework extends the base configuration:

```
Base Preset (common standards, anti-patterns, protocols)
  ├── nextjs   (pnpm, App Router, Server Components, 2 rule files)
  └── react    (npm, Vite SPA, React Router)
```

Presets customize: language, package manager, commands, architecture, coding standards, anti-patterns, rule files, and test framework. The base preset provides memory protocol, documentation protocol, diagram maintenance, and agent-friendly code guidelines that all frameworks inherit.

Sub-choices (state management, backend, ORM) determine which compressed docs are included in `.claude-docs/`.

## Development

```bash
# Install dependencies
npm install

# Run tests (370 tests across 25 files)
npm test

# Watch mode
npm run test:watch

# Type check
npm run typecheck

# Build
npm run build

# Run locally without building
npx tsx src/index.ts -- --preset nextjs --dry-run
```

### Project Structure

```
src/
├── index.ts              # CLI entry point
├── cli.ts                # Argument parsing + interactive prompts
├── detect.ts             # Framework auto-detection
├── scaffold.ts           # Orchestrator + file writer
├── presets/
│   ├── types.ts          # Shared types (Preset, ScaffoldOptions, etc.)
│   ├── base.ts           # Base preset with common standards
│   ├── index.ts          # Preset registry
│   ├── nextjs.ts         # Next.js App Router preset
│   └── react.ts          # React (Vite/CRA) preset
└── generators/
    ├── index.ts           # Barrel exports
    ├── claude-md.ts       # CLAUDE.md with all sections
    ├── commands.ts        # 6 project commands
    ├── docs.ts            # Compressed docs for .claude-docs/
    ├── docs-mapping.ts    # Sub-choice → doc resolution
    ├── gitignore.ts       # .gitignore updates
    ├── hooks.ts           # .claude/settings.json with hooks
    ├── launchd.ts         # macOS plist files
    ├── local-md.ts        # CLAUDE.local.md template
    ├── memory.ts          # Memory files + diagrams directory
    ├── meta-commands.ts   # /add-skill + /compress-docs
    ├── review-command.ts  # /review + 2 reviewer agents
    ├── rules.ts           # Path-scoped rule files from preset
    ├── scripts.ts         # Compound learning + post-commit scripts
    ├── skill-agents.ts    # 4 skill agents
    ├── skills.ts          # 7 skill commands
    └── tasks.ts           # Task system + /next + /batch
```

## Design Decisions

**Session-based over phase-based.** We removed the original 7-phase sequential pipeline in favor of session-based parallel execution. This aligns with how Boris Cherny (Claude Code creator) actually works — running 5+ Claudes in parallel via git worktrees, not sequentially through phases. Vercel's evals confirmed flat structures outperform complex hierarchies.

**Compressed docs over skill files.** Vercel's AGENTS.md evals showed 100% pass rate with embedded compressed docs vs 53% with separate skill files. All framework knowledge lives in `.claude-docs/` as ~8KB pipe-delimited indexes that Claude reads as passive context.

**Skill agents over phase agents.** Instead of 7 layer-specific phase agents (UI → API Client → State → Repository → Service → Controller → Integration), we use 4 role-based skill agents (frontend-developer, backend-architect, file-documenter, test-writer) + 2 reviewer agents. Tasks are grouped by feature (vertical slices), not by layer.

**Dynamic skill system.** `/add-skill` and `/compress-docs` let users extend the system without modifying generated files. New knowledge is compressed into `.claude-docs/` and indexed in CLAUDE.md automatically.

## References

- [Vercel AGENTS.md evals](https://vercel.com/blog/agents-md) — Passive context beats skills (100% vs 53%)
- [Boris Cherny's Claude Code tips](https://x.com/nicoritschel/status/1882176165076164942) — Parallel worktrees, Plan Mode, lean configs
- [Ryan Carson](https://x.com/rlogancarson) — Compound learning loop, autonomous overnight building
- [Compound Engineering](https://github.com/kieranklaassen/compound-engineering) — Nightly review + auto-compound pattern
- [Anthropic Claude Code docs](https://docs.anthropic.com/en/docs/claude-code) — Official best practices

## License

MIT

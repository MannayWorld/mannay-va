# create-claude-agency

Scaffold the complete **Claude Code Dev Agency** setup for any project. One command generates 50+ files: CLAUDE.md, phase agents, slash commands, skills, compound learning scripts, memory structure, hooks, rules, launchd automation, and more.

Based on the [claude-dev-workflow](https://github.com/lgui30/claude-dev-workflow) 7-phase pipeline and the January 2026 best practices (Vercel AGENTS.md evals, Boris Cherny's lean configs, Ryan Carson's compound learning loop).

## Supported Frameworks

| Framework | Preset Name | Skills Included |
|-----------|-------------|-----------------|
| Next.js (App Router) | `nextjs` | All 9 (full-stack: NestJS, Drizzle, TanStack Query, Zustand, MSW, etc.) |
| React (Vite/CRA) | `react` | 5 (BFF, MSW, TanStack Query, Vitest, Zustand) |
| React Native | `react-native` | 3 (MSW, Vitest, Zustand) |
| Python (FastAPI/Django) | `python` | None yet (framework-specific TBD) |
| Rust (Cargo) | `rust` | None yet (framework-specific TBD) |
| C# / .NET | `csharp` | None yet (framework-specific TBD) |

## Quick Start

```bash
# Run directly with npx
npx create-claude-agency -p nextjs -n my-app -d ./my-app

# Or install globally
npm install -g create-claude-agency
create-claude-agency -p nextjs -n my-app -d ./my-app
```

## Usage

### Interactive Mode

Run without a preset flag to get guided prompts:

```bash
create-claude-agency
```

You'll be asked for:
1. Target directory
2. Project name
3. Preset selection (auto-detect or manual)
4. Feature toggles (hooks, compound scripts, launchd)

### Non-Interactive Mode

Pass all options as flags:

```bash
create-claude-agency \
  --preset nextjs \
  --name my-app \
  --dir ./my-app \
  --launchd
```

### Auto-Detection

Let the CLI detect your framework from project files:

```bash
cd ./my-existing-project
create-claude-agency --detect
```

Detection priority: `Cargo.toml` (Rust) > `.csproj` (C#) > `pyproject.toml` (Python) > `package.json` (Next.js / React Native / React).

### Dry Run

Preview what would be generated without writing files:

```bash
create-claude-agency --preset nextjs --dry-run
```

### CLI Flags

| Flag | Description | Default |
|------|-------------|---------|
| `-p, --preset <name>` | Framework preset (`nextjs`, `react`, `react-native`, `python`, `rust`, `csharp`) | _(interactive)_ |
| `-n, --name <name>` | Project name | Directory basename |
| `-d, --dir <path>` | Target directory | `.` |
| `--detect` | Auto-detect framework from project files | `false` |
| `--no-hooks` | Skip `.claude/settings.json` hooks | _(included)_ |
| `--no-scripts` | Skip compound learning scripts | _(included)_ |
| `--no-compound` | Skip compound scripts and launchd | _(included)_ |
| `--launchd` | Include macOS launchd plists | `false` |
| `--dry-run` | Preview without writing files | `false` |
| `--force` | Overwrite existing files | `false` |

## What It Generates

A full scaffold for Next.js produces **57 files** across **14 directories**:

```
your-project/
├── CLAUDE.md                              # Behavioral config (lean, <200 lines)
├── CLAUDE.local.md                        # Personal preferences (gitignored)
├── .phase-context.json                    # Phase state chaining for 7-phase pipeline
├── .gitignore                             # Updated with Claude-specific entries
│
├── .claude/
│   ├── agents/                            # 7 phase-specific agents
│   │   ├── frontend-phase-1.md            #   Presentational UI
│   │   ├── frontend-phase-2.md            #   API Client & Mocks
│   │   ├── frontend-phase-3.md            #   Smart Components & State
│   │   ├── backend-phase-4.md             #   Repository Layer (TDD)
│   │   ├── backend-phase-5.md             #   Service Layer (TDD)
│   │   ├── backend-phase-6.md             #   Controller Layer (TDD)
│   │   └── integration-phase-7.md         #   Full Stack Integration
│   │
│   ├── commands/                          # 9 slash commands
│   │   ├── commit.md                      #   Phase-scoped conventional commits
│   │   ├── implement.md                   #   Phase dispatcher
│   │   ├── phased-plan.md                 #   Generate 7-phase plan from story
│   │   ├── pr.md                          #   PR with phase breakdown
│   │   ├── prd.md                         #   Product Requirements Document
│   │   ├── progress.md                    #   Visual ASCII progress bar
│   │   ├── retro.md                       #   Git-based retrospective
│   │   ├── story.md                       #   User story with BDD scenarios
│   │   └── validate.md                    #   Quality gate (8 checks)
│   │
│   ├── skills/                            # Framework-specific skills (varies by preset)
│   │   ├── bff-patterns.md
│   │   ├── drizzle-repository.md
│   │   ├── msw-mocking.md
│   │   ├── nestjs-architecture.md
│   │   ├── nextjs-patterns.md
│   │   ├── tanstack-query.md
│   │   ├── testcontainers.md
│   │   ├── vitest-testing.md
│   │   └── zustand-state.md
│   │
│   ├── rules/                             # Path-scoped absolute rules
│   │   ├── api-security.md                #   OWASP rules for API files
│   │   └── frontend-patterns.md           #   React/Next.js patterns
│   │
│   ├── memory/                            # Persistent context files
│   │   ├── summaries.md                   #   Session summaries
│   │   ├── decisions.md                   #   Architecture decisions (ADR format)
│   │   ├── tasks.json                     #   Feature tracking with passes: true/false
│   │   ├── session-log.txt                #   Hook-generated session log
│   │   └── diagrams/                      #   Mermaid architecture diagrams
│   │       ├── auth-flow.md
│   │       ├── navigation-flow.md
│   │       └── data-fetching-flow.md
│   │
│   ├── settings.json                      # Hooks (pre/post tool, stop, notification)
│   ├── temp/                              # Sub-agent reports
│   └── logs/                              # Automation logs
│
├── scripts/
│   ├── compound/
│   │   ├── daily-review.sh                # Nightly 10:30 PM — extract learnings
│   │   └── auto-compound.sh               # Nightly 11:00 PM — implement next priority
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

## How It Works

### Architecture

```
CLI (commander + inquirer)
  │
  ├── parseCliArgs()          Parse flags
  ├── detectFramework()       Auto-detect from project files
  ├── promptForOptions()      Interactive prompts (if needed)
  │
  └── scaffold(options)       Orchestrator
        │
        ├── getPreset(name)   Load base + framework overrides
        │
        ├── generateClaudeMd()       CLAUDE.md with all PRD sections
        ├── generateRules()          Path-scoped .claude/rules/
        ├── generateMemory()         Memory files + Mermaid diagrams
        ├── generateCommands()       9 slash commands
        ├── generateHooks()          .claude/settings.json
        ├── generateScripts()        Compound learning scripts
        ├── generateLaunchd()        macOS plists
        ├── generateAgents()         7 phase agents
        ├── generateSkills(preset)   Framework-filtered skills
        ├── generatePhaseContext()   .phase-context.json
        ├── generateLocalMd()        CLAUDE.local.md
        └── updateGitignore()        Append Claude entries
```

### Preset System

Each framework has a **preset** that extends the base configuration:

```
Base Preset (common standards, anti-patterns, protocols)
  ├── nextjs   (pnpm, App Router, Server Components, 2 rule files)
  ├── react    (npm, Vite SPA, React Router)
  ├── react-native (npm, Expo, mobile patterns)
  ├── python   (pip, pytest, PEP 8)
  ├── rust     (cargo, clippy, Result patterns)
  └── csharp   (dotnet, xUnit, LINQ)
```

Presets customize: language, package manager, commands, architecture, coding standards, anti-patterns, rule files, and test framework. The base preset provides memory protocol, documentation protocol, and agent-friendly code guidelines that all frameworks inherit.

### What Changes Per Framework

| Feature | Next.js | Python | Rust | C# |
|---------|---------|--------|------|-----|
| Package manager | `pnpm` | `pip` | `cargo` | `dotnet` |
| Test command | `pnpm test` | `pytest` | `cargo test` | `dotnet test` |
| Formatter in hooks | Prettier | Black | rustfmt | dotnet format |
| Protected paths | `node_modules/` | `__pycache__/`, `.venv/` | `target/` | `bin/`, `obj/` |
| Skills | 9 | 0 (TBD) | 0 (TBD) | 0 (TBD) |
| Rule files | 2 (api-security, frontend-patterns) | 1 (api-security) | 1 (rust-patterns) | 1 (api-security) |

### The 7-Phase Pipeline

The generated agents, commands, and phase context enable a structured development workflow:

```
Phase 1: UI Components        → /implement Phase 1 → /validate → /commit
Phase 2: API Client & Mocks   → /implement Phase 2 → /validate → /commit
Phase 3: State & Pages        → /implement Phase 3 → /validate → /commit
Phase 4: Repository (TDD)     → /implement Phase 4 → /validate → /commit
Phase 5: Service (TDD)        → /implement Phase 5 → /validate → /commit
Phase 6: Controller (TDD)     → /implement Phase 6 → /validate → /commit
Phase 7: Integration           → /implement Phase 7 → /validate → /commit → /pr
```

Typical workflow:
1. `/prd My Feature` — Generate a Product Requirements Document
2. `/story US-001 User can do X` — Create a user story with BDD scenarios
3. `/phased-plan US-001` — Map story to 7-phase plan
4. `/implement Phase 1` through `/implement Phase 7` — Build each phase
5. `/validate Phase N` — Quality gate after each phase
6. `/commit` — Phase-scoped conventional commit
7. `/pr` — Pull request with full phase breakdown
8. `/retro` — Git-based retrospective, compound learnings

### Compound Learning Loop

The generated scripts enable a nightly automation cycle:

| Time | Script | Purpose |
|------|--------|---------|
| 10:30 PM | `daily-review.sh` | Reviews day's Claude threads, extracts learnings, updates CLAUDE.md |
| 11:00 PM | `auto-compound.sh` | Pulls fresh learnings, picks top priority from reports, implements, opens PR |

The agent gets smarter every night because it reads its own updated CLAUDE.md before each run.

### Post-Commit Automation

`scripts/hooks/post-commit.sh` spawns a background Claude agent on every commit to:
- Update docs affected by changed files
- Update `.claude/memory/summaries.md`
- Update Mermaid diagrams if auth/routing/data-fetching code changed
- Update CHANGELOG.md if user-facing changes

Install it: `cp scripts/hooks/post-commit.sh .git/hooks/post-commit`

## Development

```bash
# Install dependencies
npm install

# Run tests (328 tests across 25 files)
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
│   ├── nextjs.ts
│   ├── react.ts
│   ├── react-native.ts
│   ├── python.ts
│   ├── rust.ts
│   └── csharp.ts
└── generators/
    ├── index.ts           # Barrel exports
    ├── agents.ts          # 7 phase agents (from claude-dev-workflow repo)
    ├── commands.ts        # 9 slash commands (from claude-dev-workflow repo)
    ├── skills.ts          # 9 skills, filtered by preset (from claude-dev-workflow repo)
    ├── claude-md.ts       # CLAUDE.md with all PRD sections
    ├── hooks.ts           # .claude/settings.json with language-specific hooks
    ├── memory.ts          # Memory files + Mermaid diagram templates
    ├── scripts.ts         # Compound learning + post-commit scripts
    ├── rules.ts           # Path-scoped rule files from preset
    ├── launchd.ts         # macOS plist files
    ├── gitignore.ts       # .gitignore updates
    ├── phase-context.ts   # .phase-context.json template
    └── local-md.ts        # CLAUDE.local.md template
```

## References

- [claude-dev-workflow](https://github.com/lgui30/claude-dev-workflow) — 7-phase pipeline, agents, commands, skills
- [Vercel AGENTS.md evals](https://vercel.com/blog/agents-md) (Jan 27, 2026) — Passive context beats skills (100% vs 53-79%)
- [Boris Cherny](https://x.com/bcherny) — "Just talk to it", lean configs, absolute rules
- [Ryan Carson](https://x.com/rlogancarson) — Compound learning loop, autonomous overnight building
- [Compound Engineering](https://github.com/kieranklaassen/compound-engineering) — Nightly review + auto-compound pattern

## License

MIT

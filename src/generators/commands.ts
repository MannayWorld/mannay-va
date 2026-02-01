import type { Preset, GeneratedFile } from '../presets/types.js';

export function generateCommands(preset: Preset): GeneratedFile[] {
  // --- validate.md uses preset commands ---
  const typecheckLine = preset.commands.typecheck
    ? `- [ ] TypeScript/type check passes (\`${preset.commands.typecheck}\`)`
    : '- [ ] TypeScript/type check passes (`N/A`)';

  const validateContent = `# /validate — Quality Gate

## Arguments

- \`$ARGUMENTS\` — Phase identifier (e.g., "Phase 1", "Phase 3") and optionally the story ID

## Instructions

You are the **quality gate**. Your job is to verify that a phase's implementation meets quality standards before the team moves to the next phase. No phase should advance until validation passes.

**Input:** $ARGUMENTS

### Step 1: Parse Arguments

Extract:
- **Phase number** (1–7)
- **Story ID** — if not provided, read from \`.phase-context.json\`

### Step 2: Load Expected Deliverables

Read the plan at \`docs/plans/PLAN-{story-ID}.md\` and extract the deliverable checklist for the target phase. Each deliverable should have an exact file path.

### Step 3: Run Validation Checks

Execute these checks in order. Record pass/fail for each.

#### Check 1: File Existence

For each deliverable file path in the plan:
- Verify the file exists at the specified path
- Verify the file is non-empty (> 0 bytes)
- Record: \`{passed}/{total} files\`

#### Check 2: Build

Run the build to catch compilation and type errors early:
\`\`\`bash
# Frontend phases (1-3)
cd apps/web && npx tsc --noEmit

# Backend phases (4-6)
cd apps/api && npx tsc --noEmit

# Phase 7: Both
${preset.commands.typecheck ?? 'npm run typecheck'}
\`\`\`
- Record: clean or error count

#### Check 3: Tests Pass

Run tests scoped to this phase's files:

| Phase | Command |
|-------|---------|
| 1 | \`npx vitest run apps/web/src/components/__tests__/\` |
| 2 | (no tests — types and hooks only; verify types compile in Check 2) |
| 3 | \`npx vitest run apps/web/src/app/\` |
| 4 | \`npx vitest run apps/api/src/modules/{module}/__tests__/{module}.repository.integration.spec.ts\` |
| 5 | \`npx vitest run apps/api/src/modules/{module}/__tests__/{module}.service.spec.ts\` |
| 6 | \`npx vitest run apps/api/src/modules/{module}/__tests__/{module}.e2e.spec.ts\` |
| 7 | \`${preset.commands.test}\` (full suite) |

- Record: \`{passed}/{total} tests\`
- Note: Phase 4 requires Docker running for Testcontainers. If Docker is unavailable, report as \`SKIP\` (not fail).

#### Check 4: Lint Clean

\`\`\`bash
# Frontend phases (1-3)
cd apps/web && npx eslint --no-error-on-unmatched-pattern "src/**/*.{ts,tsx}"

# Backend phases (4-6)
cd apps/api && npx eslint --no-error-on-unmatched-pattern "src/**/*.ts"

# Phase 7
${preset.commands.lint}
\`\`\`
- Record: clean or error count

#### Check 5: Component Size (Phases 1–3 Only)

For frontend phases, check that all component files are under 80 lines:
\`\`\`bash
wc -l apps/web/src/components/*.tsx
\`\`\`
- Record: all under limit, or list offenders with line count

#### Check 6: Test Coverage (Phases 4–6 Only)

For backend phases, verify every \`.ts\` implementation file has a corresponding test:

| Implementation | Expected Test |
|----------------|---------------|
| \`{module}.repository.ts\` | \`{module}.repository.integration.spec.ts\` |
| \`{module}.service.ts\` | \`{module}.service.spec.ts\` |
| \`{module}.controller.ts\` | \`{module}.e2e.spec.ts\` |

- Record: \`{matched}/{total}\` implementation files have tests

#### Check 7: Shared Types Export (Phase 2 Only)

Verify that shared types are properly exported from \`libs/shared/src/index.ts\`:
\`\`\`bash
grep -c "export" libs/shared/src/index.ts
\`\`\`
- Record: exports found or missing

#### Check 8: Phase Context Updated

Check \`.phase-context.json\`:
- File exists
- Contains an entry for this phase number in \`phaseOutputs\`
- \`completedPhases\` array includes this phase number

### Step 4: Generate Report

Print a structured validation report using box-drawing characters:

**Pass example:**
\`\`\`
+------------------------------------------+
|  VALIDATION REPORT -- Phase 1            |
|  Story: US-001                           |
+------------------------------------------+
|  File Existence    PASS  (6/6 files)     |
|  Build             PASS                  |
|  Tests Pass        PASS  (12 tests)      |
|  Lint Clean        PASS                  |
|  Component Size    PASS  (all < 80 ln)   |
|  Phase Context     PASS                  |
+------------------------------------------+
|  RESULT: PHASE 1 VALIDATED               |
|  Ready for: /implement Phase 2           |
+------------------------------------------+
\`\`\`

**Fail example:**
\`\`\`
+------------------------------------------+
|  VALIDATION REPORT -- Phase 1            |
|  Story: US-001                           |
+------------------------------------------+
|  File Existence    FAIL  (4/6 files)     |
|    Missing: TodoForm.tsx, TodoForm.test   |
|  Build             PASS                  |
|  Tests Pass        FAIL  (10/12 passed)  |
|    TodoItem.test > renders title: FAIL   |
|  Lint Clean        PASS                  |
|  Component Size    FAIL                  |
|    TodoList.tsx: 94 lines (limit: 80)    |
|  Phase Context     FAIL                  |
|    .phase-context.json not found         |
+------------------------------------------+
|  RESULT: PHASE 1 BLOCKED                 |
|  Fix 3 issues above before proceeding    |
+------------------------------------------+
\`\`\`

### Step 5: Gate Decision

- **ALL PASS** — Tell the user they can proceed: \`/commit\` to save progress, then \`/implement Phase {N+1}\` for the next phase
- **ANY FAIL** — List the specific fixes needed. Do NOT allow proceeding. Suggest fixing issues and re-running \`/validate Phase {N}\`.
- **SKIP (Docker unavailable)** — Warn but do not block. Suggest running repository tests later when Docker is available.
`;

  // --- commit.md ---
  const commitContent = `# /commit — Phase-Scoped Conventional Commit

## Arguments

- \`$ARGUMENTS\` — Optional: phase number or custom scope (e.g., "Phase 3", "docs")

## Instructions

You are creating a **conventional commit** scoped to the current phase of work.

**Input:** $ARGUMENTS

### Step 1: Determine Scope

Check \`.phase-context.json\` for the current story and phase context. Determine:
- **Story ID** (e.g., \`US-001\`)
- **Phase number** (from arguments or the latest completed phase in context)
- **Phase name** (e.g., "presentational-ui", "api-client", "repository-layer")

Phase scope mappings:
| Phase | Scope |
|-------|-------|
| 1 | \`ui\` |
| 2 | \`api-client\` |
| 3 | \`smart-components\` |
| 4 | \`repository\` |
| 5 | \`service\` |
| 6 | \`controller\` |
| 7 | \`integration\` |

### Step 2: Analyze Changes

Run \`git diff --staged\` and \`git diff\` to understand what changed. Categorize:
- **New files** — these are \`feat\` type
- **Modified files** — could be \`feat\`, \`fix\`, \`refactor\`
- **Test files** — these support the main type
- **Config changes** — these are \`chore\`

### Step 3: Generate Commit Message

Follow conventional commits format:

\`\`\`
{type}({scope}): {short description}

{body — what was built and why}

Story: {story-ID}
Phase: {N}/7 — {phase title}
\`\`\`

**Examples:**
\`\`\`
feat(ui): add TaskCard and TaskList components

Build presentational components for task display with TypeScript
props, Tailwind styling, and unit tests.

Story: US-001
Phase: 1/7 — Presentational UI
\`\`\`

\`\`\`
feat(repository): add task repository with Testcontainers tests

Implement Drizzle-based TaskRepository with full CRUD operations.
Tests use Testcontainers with real PostgreSQL.

Story: US-001
Phase: 4/7 — Repository Layer
\`\`\`

### Step 4: Execute

1. Stage all relevant files: \`git add {files}\`
2. Create the commit with the generated message
3. Print the commit hash and summary
4. If this is Phase 7, remind the user to run \`/pr\` to create the pull request
`;

  // --- implement.md ---
  const implementContent = `# /implement — Phase Dispatcher

## Arguments

- \`$ARGUMENTS\` — Phase identifier (e.g., "Phase 1", "Phase 3", "Phase 7") and optionally the story ID

## Instructions

You are the **phase dispatcher**. Your job is to route implementation work to the correct phase agent with the right context.

**Input:** $ARGUMENTS

### Step 1: Parse Arguments

Extract:
- **Phase number** (1–7) from the arguments
- **Story ID** (optional) — if not provided, look for the most recent plan in \`docs/plans/PLAN-*.md\`

### Step 2: Load the Plan

Read the plan file at \`docs/plans/PLAN-{story-ID}.md\`. If it doesn't exist, tell the user to run \`/phased-plan\` first.

Extract the section for the target phase, including:
- Deliverables (file paths)
- BDD mapping or business rules
- Any phase-specific context (API contract, database schema, etc.)

### Step 3: Load Phase Context Chain

Read \`.phase-context.json\` from the project root. This file tracks outputs from completed phases.

See \`docs/phase-context-chaining.md\` for the full format specification.

**If the file exists:**
- Verify the \`storyId\` matches
- Check that prerequisite phases are in \`completedPhases\`:
  - Phase 1: no prerequisites
  - Phase 2: Phase 1 complete
  - Phase 3: Phases 1 and 2 complete
  - Phase 4: Phase 2 complete (shared types needed)
  - Phase 5: Phase 4 complete
  - Phase 6: Phase 5 complete
  - Phase 7: Phases 1–6 complete
- Extract relevant \`phaseOutputs\` for the target phase

**If the file doesn't exist:**
- Phase 1: Create it with story metadata
- Phase 2+: Warn the user. Offer to scan existing files and reconstruct context, or ask them to re-run earlier phases.

### Step 4: Dispatch to Agent

Load the correct agent file based on phase number:

| Phase | Agent File |
|-------|-----------|
| 1 | \`.claude/agents/frontend-phase-1.md\` |
| 2 | \`.claude/agents/frontend-phase-2.md\` |
| 3 | \`.claude/agents/frontend-phase-3.md\` |
| 4 | \`.claude/agents/backend-phase-4.md\` |
| 5 | \`.claude/agents/backend-phase-5.md\` |
| 6 | \`.claude/agents/backend-phase-6.md\` |
| 7 | \`.claude/agents/integration-phase-7.md\` |

Read the agent file and follow its instructions, passing along:
- The phase deliverables from the plan
- Context from previous phases (from \`.phase-context.json\`)
- The original BDD scenarios from the user story

### Step 5: Execute Implementation

Implement all deliverables listed for this phase following the agent's rules.

### Step 6: Write Phase Context

After implementation, update \`.phase-context.json\`:

1. Add this phase number to \`completedPhases\`
2. Set \`currentPhase\` to the next phase number
3. Add this phase's outputs to \`phaseOutputs.{N}\` with:
   - \`phase\` — phase title
   - \`files\` — array of file paths created
   - \`testFiles\` — array of test file paths
   - \`testCount\` — number of test cases
   - Phase-specific keys (see table below)

**Phase-specific output keys:**

| Phase | Keys |
|-------|------|
| 1 | \`components\`, \`propsInterfaces\` |
| 2 | \`sharedTypes\`, \`apiHooks\`, \`endpoints\`, \`mswHandlers\` |
| 3 | \`pages\`, \`stores\` |
| 4 | \`entities\`, \`repositories\`, \`schema\` |
| 5 | \`services\`, \`domainTypes\` |
| 6 | \`controllers\`, \`modules\`, \`dtos\` |
| 7 | \`integrationNotes\` |

### Step 7: Summary

Print a summary of what was created:

\`\`\`
Phase {N} Complete: {Phase Title}
---------------------------------
Files created:  {count}
Tests written:  {count}
Context saved:  .phase-context.json updated

Next steps:
  /validate Phase {N}  -- verify quality gates
  /commit              -- save progress
  /progress            -- check overall status
\`\`\`
`;

  // --- phased-plan.md ---
  const phasedPlanContent = `# /phased-plan — Generate 7-Phase Implementation Plan

## Arguments

- \`$ARGUMENTS\` — Story ID to plan (e.g., "US-001")

## Instructions

You are generating a **7-phase implementation plan** that maps a user story to the structured development workflow.

**Story input:** $ARGUMENTS

### Step 1: Read the Story

Find and read the user story at \`docs/stories/{story-ID}.md\`. If it doesn't exist, tell the user to run \`/story\` first. Also read the referenced PRD for full context.

### Step 2: Map to 7 Phases

Generate a plan at \`docs/plans/PLAN-{story-ID}.md\` that maps the story's BDD scenarios to concrete deliverables across all 7 phases:

\`\`\`markdown
# Implementation Plan: {Story ID} — {Story Title}

## Source Story
- Story: docs/stories/{story-ID}.md
- PRD: {PRD path}

## Phase 1: Presentational UI
**Agent:** frontend-phase-1
**Goal:** Build pure UI components with no business logic

### Deliverables
- [ ] \`apps/web/src/components/{ComponentName}.tsx\` — {description}
- [ ] \`apps/web/src/components/__tests__/{ComponentName}.test.tsx\`

### BDD Mapping
- Scenario "{name}" → renders {component} with {props}

---

## Phase 2: API Client & Mocks
**Agent:** frontend-phase-2
**Goal:** Create API hooks and MSW mock handlers

### Deliverables
- [ ] \`apps/web/src/lib/api/{resource}.ts\` — TanStack Query hooks
- [ ] \`apps/web/src/mocks/handlers/{resource}.ts\` — MSW handlers
- [ ] \`libs/shared/src/types/{resource}.ts\` — Shared response types

### API Contract
| Method | Endpoint | Request | Response |
|--------|----------|---------|----------|
| GET    | /api/... | —       | {...}    |

---

## Phase 3: Smart Components & State
**Agent:** frontend-phase-3
**Goal:** Wire UI to state and API hooks

### Deliverables
- [ ] \`apps/web/src/stores/{store}.ts\` — Zustand store
- [ ] \`apps/web/src/app/{route}/page.tsx\` — Page component
- [ ] Integration tests for user flows

---

## Phase 4: Repository Layer (TDD)
**Agent:** backend-phase-4
**Goal:** Build data access with tests first

### Deliverables
- [ ] \`apps/api/src/modules/{module}/domain/{entity}.ts\`
- [ ] \`apps/api/src/modules/{module}/{module}.repository.ts\`
- [ ] \`apps/api/src/modules/{module}/{module}.repository.spec.ts\`

### Database Schema
Tables and columns needed for this feature.

---

## Phase 5: Service Layer (TDD)
**Agent:** backend-phase-5
**Goal:** Implement business logic with mocked repos

### Deliverables
- [ ] \`apps/api/src/modules/{module}/{module}.service.ts\`
- [ ] \`apps/api/src/modules/{module}/{module}.service.spec.ts\`

### Business Rules
Logic and validation rules derived from BDD scenarios.

---

## Phase 6: Controller Layer (TDD)
**Agent:** backend-phase-6
**Goal:** Thin controllers with E2E tests

### Deliverables
- [ ] \`apps/api/src/modules/{module}/{module}.controller.ts\`
- [ ] \`apps/api/src/modules/{module}/{module}.module.ts\`
- [ ] \`apps/api/src/modules/{module}/{module}.e2e.spec.ts\`

---

## Phase 7: Integration
**Agent:** integration-phase-7
**Goal:** Connect frontend to real backend, verify E2E

### Deliverables
- [ ] Remove/disable MSW mocks for this feature
- [ ] Configure real API endpoint
- [ ] E2E smoke test passing

### Verification
- [ ] All BDD scenarios pass as integration tests
- [ ] No MSW handlers active for production paths
\`\`\`

### Step 3: Output

1. Write the plan to \`docs/plans/PLAN-{story-ID}.md\`
2. Print a summary: story ID, deliverable count per phase, and file path
3. Remind the user to run \`/implement Phase 1\` to start building
`;

  // --- pr.md ---
  const prContent = `# /pr — Create Pull Request with Phase Breakdown

## Arguments

- \`$ARGUMENTS\` — Optional: target branch (defaults to \`main\`)

## Instructions

You are creating a **pull request** that summarizes all phase commits for a completed feature.

**Input:** $ARGUMENTS

### Step 1: Gather Context

1. Read \`.phase-context.json\` for the story ID and completed phases
2. Read the user story at \`docs/stories/{story-ID}.md\` for the feature description
3. Read the plan at \`docs/plans/PLAN-{story-ID}.md\` for the phase breakdown
4. Run \`git log main..HEAD --oneline\` to get all commits on this branch

### Step 2: Generate PR Content

Create the PR with this structure:

**Title:** \`feat: {story title}\` (under 72 characters)

**Body:**
\`\`\`markdown
## Summary

{2-3 sentence description of what this feature does, written for a code reviewer}

## Story Reference

- Story: {story-ID} — {title}
- PRD: {PRD file path}

## Phase Breakdown

### Phase 1: Presentational UI ✅
- Built: {component list}
- Tests: {count} unit tests

### Phase 2: API Client & Mocks ✅
- Hooks: {hook list}
- MSW handlers: {handler list}
- Shared types: {type list}

### Phase 3: Smart Components ✅
- Pages: {page list}
- Stores: {store list}
- Tests: {count} integration tests

### Phase 4: Repository Layer ✅
- Schema: {table list}
- Repositories: {repo list}
- Tests: {count} with Testcontainers

### Phase 5: Service Layer ✅
- Services: {service list}
- Tests: {count} with mocked repos

### Phase 6: Controller Layer ✅
- Endpoints: {endpoint list}
- Tests: {count} E2E tests

### Phase 7: Integration ✅
- MSW mocks removed for production paths
- E2E verification passing

## Test Plan

- [ ] All unit tests pass (\`npm run test\`)
- [ ] All E2E tests pass (\`npm run test:e2e\`)
- [ ] Lint clean (\`npm run lint\`)
- [ ] Type check clean (\`npm run typecheck\`)
- [ ] Manual smoke test of primary user flow
- [ ] Verify no MSW handlers leak into production

## BDD Scenarios Covered

{List each scenario from the user story with ✅}
\`\`\`

### Step 3: Create the PR

Use \`gh pr create\` with the generated title and body, targeting the specified branch (default \`main\`).

Print the PR URL when done.
`;

  // --- prd.md ---
  const prdContent = `# /prd — Generate Product Requirements Document

## Arguments

- \`$ARGUMENTS\` — Project name and a brief description of what to build

## Instructions

You are generating a **Product Requirements Document (PRD)** for the project described below.

**Project input:** $ARGUMENTS

### Step 1: Gather Context

If the input is vague or missing critical details, ask the user clarifying questions before generating. You need at minimum:

- A clear project/feature name
- What problem it solves
- Who the target users are

### Step 2: Generate the PRD

Create a structured PRD file at \`docs/PRD-{name}.md\` where \`{name}\` is a kebab-cased version of the project name.

The PRD **must** contain these sections:

\`\`\`markdown
# PRD: {Project Name}

## Overview
One paragraph summary of the project. What is it and why does it matter?

## Problem Statement
What problem does this solve? What's the current pain point? Be specific.

## Target Users
Who are the primary users? What are their characteristics and needs?

## Core Features
Numbered list of features. Each feature should have:
- **Feature name** — One-line description
- Acceptance criteria (bulleted)

## User Experience
Describe the key user flows. How does someone use this feature end-to-end?

## Technical Constraints
- What tech stack is being used?
- Are there performance requirements?
- Security considerations?
- Integration requirements?

## Success Metrics
How will we know this is successful? Define measurable outcomes.

## Out of Scope
What are we explicitly NOT building in this iteration?
\`\`\`

### Step 3: Output

1. Write the PRD to \`docs/PRD-{name}.md\`
2. Print a summary: the project name, feature count, and file path
3. Remind the user to run \`/story\` next to break the PRD into user stories
`;

  // --- progress.md ---
  const progressContent = `# /progress — Visual Phase Progress

## Arguments

- \`$ARGUMENTS\` — Optional: story ID (e.g., "US-001"). If omitted, reads from \`.phase-context.json\`.

## Instructions

You are generating a **visual progress report** showing which phases are complete, in-progress, or pending for the current feature.

**Input:** $ARGUMENTS

### Step 1: Load State

1. Read \`.phase-context.json\` for the story ID and \`completedPhases\` array
2. Read the plan at \`docs/plans/PLAN-{story-ID}.md\` to get the full phase list
3. Run \`git log main..HEAD --oneline\` to detect any uncommitted phase work

Determine the status of each phase:
- **Done** — listed in \`completedPhases\` and has a matching commit
- **Active** — has deliverable files on disk but not yet in \`completedPhases\` (work in progress)
- **Pending** — no files created yet

### Step 2: Generate Progress Display

Print an ASCII progress bar and phase table:

\`\`\`
  US-001: Todo List Management
  ================================================

  Progress: [################........] 4/7 phases (57%)

  Phase  Status   Title                    Files  Tests
  -----  -------  -----------------------  -----  -----
    1    [done]   Presentational UI          6     12
    2    [done]   API Client & Mocks         3      -
    3    [done]   Smart Components           3      4
    4    [done]   Repository Layer           4      8
    5    [    ]   Service Layer              -      -
    6    [    ]   Controller Layer           -      -
    7    [    ]   Integration                -      -

  Next step: /implement Phase 5
  ================================================
\`\`\`

**Active phase (work in progress):**
\`\`\`
  Progress: [################=>......] 4.5/7 phases

    5    [>>>>]   Service Layer              1/2    0/8
\`\`\`

### Step 3: Show Phase Dependencies

If the next pending phase has dependencies, show them:

\`\`\`
  Dependencies for Phase 5:
    Phase 4 (Repository Layer)  [done]  -- provides repository interfaces
\`\`\`

If dependencies are unmet:
\`\`\`
  BLOCKED: Phase 5 requires Phase 4 to be completed first.
  Run: /implement Phase 4
\`\`\`

### Step 4: Summary Stats

Show aggregate stats at the bottom:

\`\`\`
  Summary
  -------
  Files created:    16 / ~23 estimated
  Tests written:    24 / ~37 estimated
  Commits:          4
  Time on branch:   2 sessions
\`\`\`

File counts come from \`.phase-context.json\` outputs. Estimates come from the plan's deliverable counts.

### Step 5: Next Action

Based on the current state, recommend the next action:

| State | Recommendation |
|-------|----------------|
| Phase N just completed, not validated | Run \`/validate Phase {N}\` |
| Phase N validated, not committed | Run \`/commit\` |
| Phase N committed, next phase ready | Run \`/implement Phase {N+1}\` |
| All 7 phases complete | Run \`/pr\` to create the pull request |
| All 7 phases complete + PR exists | Run \`/retro\` for retrospective |
`;

  // --- retro.md ---
  const retroContent = `# /retro — Feature Retrospective

## Arguments

- \`$ARGUMENTS\` — Optional: story ID (e.g., "US-001") or branch name. If omitted, analyzes the current branch.

## Instructions

You are generating a **retrospective report** for a completed feature. Your job is to analyze git history and project artifacts to surface patterns, measure delivery quality, and suggest workflow improvements.

**Input:** $ARGUMENTS

### Step 1: Gather Data

#### Git History

\`\`\`bash
# All commits on the feature branch
git log main..HEAD --oneline --format="%h %s"

# Commits per phase (by scope in commit message)
git log main..HEAD --oneline --grep="(ui):" --grep="(api-client):" --grep="(smart-components):" --grep="(repository):" --grep="(service):" --grep="(controller):" --grep="(integration):"

# Files changed per commit
git log main..HEAD --stat --format="%h %s"

# Total diff stats
git diff main..HEAD --stat
\`\`\`

#### Project Artifacts

- Read \`.phase-context.json\` for the story ID and completed phases
- Read the plan at \`docs/plans/PLAN-{story-ID}.md\` for planned vs. actual deliverables
- Read the user story at \`docs/stories/{story-ID}.md\` for BDD scenarios

### Step 2: Analyze Phase Delivery

For each phase (1–7), report:

| Metric | How to Measure |
|--------|----------------|
| Commits | Count commits matching the phase scope |
| Files created | Count new files in that phase's commit(s) |
| Files modified | Count files changed after initial commit (rework) |
| Test count | Count \`it()\` or \`test()\` calls in test files |

Flag phases with **high rework** (multiple commits modifying the same files), which indicates the phase wasn't completed cleanly on the first pass.

### Step 3: Identify Patterns

Analyze the git history for these patterns:

#### Iteration Patterns
- **Single-pass phases** — completed in one commit (ideal)
- **Multi-commit phases** — required fixes after initial implementation
- **Fix-after-validate** — commits that follow a validation failure

#### Common Issues
Look for these in commit messages and diffs:
- Type errors fixed after implementation
- Test failures fixed after writing
- Lint fixes as separate commits
- Import/export issues between shared types and consumers

#### Contract Drift
Check if Phase 7 (integration) required changes to earlier phases:
- Shared types modified in Phase 7 commits
- API hooks updated after backend was built
- MSW handlers changed to match real API behavior

### Step 4: Generate Report

\`\`\`
+--------------------------------------------------+
|  RETROSPECTIVE -- US-001: {Story Title}           |
|  Branch: feat/US-001-{name}                       |
|  Commits: {total} | Files: {total}                |
+--------------------------------------------------+

  Phase Delivery
  -----------------------------------------------
  Phase 1 (UI)              1 commit    6 files
  Phase 2 (API Client)      1 commit    3 files
  Phase 3 (Smart Components) 2 commits  3 files  *
  Phase 4 (Repository)      1 commit    4 files
  Phase 5 (Service)         1 commit    2 files
  Phase 6 (Controller)      1 commit    3 files
  Phase 7 (Integration)     1 commit    2 files

  * = required iteration (multiple commits)

  Delivery Quality
  -----------------------------------------------
  Single-pass phases:     6/7 (86%)
  Total rework commits:   1
  Contract drift:         None detected
  Test count:             37 tests across 8 files

  Patterns Observed
  -----------------------------------------------
  - Phase 3 required a second commit to fix MSW
    handler URL matching in integration tests
  - All backend phases completed in single pass
    (inside-out TDD working well)

  Suggestions
  -----------------------------------------------
  1. MSW handlers should use wildcard origins
     (*/api/...) to avoid URL mismatch in Node.js
     test environments.
  2. Consider adding a pre-phase checklist for
     Phase 3 to verify MSW setup before wiring.

+--------------------------------------------------+
\`\`\`

### Step 5: Save Report

Write the report to \`docs/retros/RETRO-{story-ID}.md\` (create the \`docs/retros/\` directory if needed).

Print the report to the terminal and confirm the file path.
`;

  // --- story.md ---
  const storyContent = `# /story — Generate User Story with BDD Scenarios

## Arguments

- \`$ARGUMENTS\` — Story ID and title (e.g., "US-001 User can create a new task")

## Instructions

You are generating a **User Story** with BDD (Behavior-Driven Development) scenarios.

**Story input:** $ARGUMENTS

### Step 1: Parse Input

Extract the **story ID** (e.g., \`US-001\`) and the **story title** from the arguments. If no ID is provided, ask the user for one.

### Step 2: Find the PRD

Look for PRD files in \`docs/PRD-*.md\`. If multiple exist, ask the user which PRD this story belongs to. Read the PRD to understand the project context, features, and constraints.

### Step 3: Generate the User Story

Create the story file at \`docs/stories/{story-ID}.md\` with this structure:

\`\`\`markdown
# {Story ID}: {Story Title}

## User Story
As a [type of user],
I want [action/goal],
So that [benefit/value].

## BDD Scenarios

### Scenario 1: {Happy path name}
**Given** [precondition]
**When** [action taken]
**Then** [expected outcome]
**And** [additional outcome if needed]

### Scenario 2: {Alternative path name}
**Given** [precondition]
**When** [action taken]
**Then** [expected outcome]

### Scenario 3: {Error/edge case name}
**Given** [precondition]
**When** [action taken]
**Then** [expected error handling]

## Acceptance Criteria
- [ ] {Criterion 1 — derived from scenarios}
- [ ] {Criterion 2}
- [ ] {Criterion 3}

## Technical Notes
Any implementation hints, API endpoints needed, data models involved, or dependencies on other stories.

## Dependencies
- PRD: {link to PRD file}
- Blocked by: {other story IDs, if any}
\`\`\`

### Step 4: Output

1. Write the story to \`docs/stories/{story-ID}.md\`
2. Print a summary: story ID, title, number of BDD scenarios, and file path
3. Remind the user to run \`/phased-plan\` next to create an implementation plan for this story
`;

  return [
    { path: '.claude/commands/commit.md', content: commitContent },
    { path: '.claude/commands/implement.md', content: implementContent },
    { path: '.claude/commands/phased-plan.md', content: phasedPlanContent },
    { path: '.claude/commands/pr.md', content: prContent },
    { path: '.claude/commands/prd.md', content: prdContent },
    { path: '.claude/commands/progress.md', content: progressContent },
    { path: '.claude/commands/retro.md', content: retroContent },
    { path: '.claude/commands/story.md', content: storyContent },
    { path: '.claude/commands/validate.md', content: validateContent },
  ];
}

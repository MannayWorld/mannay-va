import type { Preset, GeneratedFile } from '../presets/types.js';

export function generateCommands(preset: Preset): GeneratedFile[] {
  // --- commit.md ---
  const commitContent = `# /commit — Conventional Commit

## Arguments

- \`$ARGUMENTS\` — Optional: custom scope (e.g., "auth", "dashboard", "api")

## Instructions

You are creating a **conventional commit** scoped to the current unit of work.

**Input:** $ARGUMENTS

### Step 1: Determine Scope

Check \`.claude/tasks/tasks.json\` for the current session and task context. Determine:
- **Session ID** (e.g., \`S1\`)
- **Task ID** (e.g., \`S1-T3\`)
- **Scope** — derive from the task type or use $ARGUMENTS if provided

Scope mappings by task type:
| Type | Default Scope |
|------|--------------|
| \`frontend\` | \`ui\` |
| \`backend\` | \`api\` |
| \`integration\` | \`integration\` |
| \`infra\` | \`infra\` |
| \`docs\` | \`docs\` |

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

Task: {task-ID}
Session: {session-ID}
\`\`\`

**Examples:**
\`\`\`
feat(ui): add TaskCard and TaskList components

Build presentational components for task display with TypeScript
props, Tailwind styling, and unit tests.

Task: S1-T1
Session: S1
\`\`\`

\`\`\`
feat(api): add user profile endpoint

Implement GET /api/users/:id with proper DTO mapping
and comprehensive test coverage.

Task: S2-T3
Session: S2
\`\`\`

### Step 4: Execute

1. Stage all relevant files: \`git add {files}\`
2. Create the commit with the generated message
3. Print the commit hash and summary
4. Suggest running \`/next\` to pick up the next task
`;

  // --- pr.md ---
  const prContent = `# /pr — Create Pull Request

## Arguments

- \`$ARGUMENTS\` — Optional: target branch (defaults to \`main\`)

## Instructions

You are creating a **pull request** that summarizes all session work for a completed feature.

**Input:** $ARGUMENTS

### Step 1: Gather Context

1. Read \`.claude/tasks/tasks.json\` for session statuses and completed tasks
2. Read any spec at \`.claude/specs/SPEC-*.md\` for the feature description
3. Run \`git log main..HEAD --oneline\` to get all commits on this branch

### Step 2: Generate PR Content

Create the PR with this structure:

**Title:** \`feat: {feature title}\` (under 72 characters)

**Body:**
\`\`\`markdown
## Summary

{2-3 sentence description of what this feature does, written for a code reviewer}

## Sessions Completed

### S1: {Session Title} ✅
- Tasks completed: {count}
- Key deliverables: {list}

### S2: {Session Title} ✅
- Tasks completed: {count}
- Key deliverables: {list}

## Test Plan

- [ ] All unit tests pass (\`npm run test\`)
- [ ] All E2E tests pass (\`npm run test:e2e\`)
- [ ] Lint clean (\`npm run lint\`)
- [ ] Type check clean (\`npm run typecheck\`)
- [ ] Manual smoke test of primary user flow

## Verification Criteria

{List each done_when criteria from tasks with ✅}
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
3. Remind the user to run \`/spec\` next to create a detailed product spec, or \`/task\` to break the PRD into implementable sessions
`;

  // --- progress.md ---
  const progressContent = `# /progress — Visual Task Progress

## Arguments

- \`$ARGUMENTS\` — Optional: session ID (e.g., "S1"). If omitted, shows all sessions.

## Instructions

You are generating a **visual progress report** showing which sessions and tasks are complete, in-progress, or pending.

**Input:** $ARGUMENTS

### Step 1: Load State

1. Read \`.claude/tasks/tasks.json\` for all sessions and their tasks
2. Run \`git log main..HEAD --oneline\` to detect commits on this branch

Determine the status of each task:
- **Done** — \`status: "done"\`
- **Active** — \`status: "in_progress"\`
- **Pending** — \`status: "pending"\` with all dependencies met
- **Blocked** — \`status: "pending"\` with unmet dependencies

### Step 2: Generate Progress Display

Print an ASCII progress bar and session table:

\`\`\`
  Feature: {spec title or branch name}
  ================================================

  Progress: [################........] 8/14 tasks (57%)

  Session    Status     Title                  Done   Total
  ---------  --------  ----------------------  ----   -----
  S1         [done]    User Management           3       3
  S2         [active]  Notifications             1       4
  S3         [pending] Settings                  0       3
  S4         [pending] Dashboard                 0       4

  Active: S2-T2 "Add push notification API"
  Next eligible: S2-T3

  ================================================
\`\`\`

### Step 3: Show Blocked Tasks

If any eligible tasks have unmet dependencies, show them:

\`\`\`
  Blocked tasks:
    S3-T1 "Settings API" — waiting on S2-T4 [in_progress]
\`\`\`

### Step 4: Summary Stats

Show aggregate stats at the bottom:

\`\`\`
  Summary
  -------
  Tasks completed:  8 / 14
  Sessions done:    1 / 4
  Commits:          12
  Time on branch:   2 sessions
\`\`\`

### Step 5: Next Action

Based on the current state, recommend the next action:

| State | Recommendation |
|-------|----------------|
| Task just completed | Run \`/next\` for the next task |
| Session just completed | Run \`/next batch\` for parallel sessions |
| All tasks complete | Run \`/pr\` to create the pull request |
| All done + PR exists | Run \`/retro\` for retrospective |
`;

  // --- retro.md ---
  const retroContent = `# /retro — Feature Retrospective

## Arguments

- \`$ARGUMENTS\` — Optional: branch name. If omitted, analyzes the current branch.

## Instructions

You are generating a **retrospective report** for a completed feature. Your job is to analyze git history and project artifacts to surface patterns, measure delivery quality, and suggest workflow improvements.

**Input:** $ARGUMENTS

### Step 1: Gather Data

#### Git History

\`\`\`bash
# All commits on the feature branch
git log main..HEAD --oneline --format="%h %s"

# Files changed per commit
git log main..HEAD --stat --format="%h %s"

# Total diff stats
git diff main..HEAD --stat
\`\`\`

#### Project Artifacts

- Read \`.claude/tasks/tasks.json\` for sessions and completed tasks
- Read any spec at \`.claude/specs/SPEC-*.md\` for planned deliverables

### Step 2: Analyze Session Delivery

For each session, report:

| Metric | How to Measure |
|--------|----------------|
| Commits | Count commits matching the session scope |
| Tasks completed | Count tasks with \`status: "done"\` |
| Files created | Count new files in that session's commits |
| Files modified | Count files changed after initial commit (rework) |
| Test count | Count \`it()\` or \`test()\` calls in test files |

Flag sessions with **high rework** (multiple commits modifying the same files), which indicates tasks weren't completed cleanly on the first pass.

### Step 3: Identify Patterns

Analyze the git history for these patterns:

#### Iteration Patterns
- **Single-commit tasks** — completed in one commit (ideal)
- **Multi-commit tasks** — required fixes after initial implementation
- **Fix-after-review** — commits that follow a review finding

#### Common Issues
Look for these in commit messages and diffs:
- Type errors fixed after implementation
- Test failures fixed after writing
- Lint fixes as separate commits
- Contract mismatches between frontend and backend tasks

### Step 4: Generate Report

\`\`\`
+--------------------------------------------------+
|  RETROSPECTIVE — {Feature Title}                  |
|  Branch: feat/{name}                              |
|  Commits: {total} | Files: {total}                |
+--------------------------------------------------+

  Session Delivery
  -----------------------------------------------
  S1 (User Management)     3 commits   8 files
  S2 (Notifications)       4 commits   6 files  *
  S3 (Settings)            2 commits   5 files

  * = required iteration (multiple commits per task)

  Delivery Quality
  -----------------------------------------------
  Single-commit tasks:  10/14 (71%)
  Total rework commits:  4
  Test count:            37 tests across 8 files

  Patterns Observed
  -----------------------------------------------
  - S2 had rework on notification API contract
    (frontend and backend had different expectations)
  - All S1 tasks completed in single commits (clean)

  Suggestions
  -----------------------------------------------
  1. Define API contracts in /spec before splitting
     into sessions to avoid contract drift.
  2. Consider running /review after each session
     instead of at the end.

+--------------------------------------------------+
\`\`\`

### Step 5: Save Report

Write the report to \`docs/retros/RETRO-{branch-name}.md\` (create the \`docs/retros/\` directory if needed).

Print the report to the terminal and confirm the file path.
`;

  // --- init-diagrams.md ---
  const initDiagramsContent = `# /init-diagrams — Analyze Codebase and Generate Architecture Diagrams

## Arguments

- \`$ARGUMENTS\` — Optional: specific directory to focus on (e.g., "src/auth", "apps/api"). If omitted, analyzes the entire codebase.

## Instructions

You are an **architecture analyst**. Your job is to read the existing codebase and generate Mermaid flowchart diagrams that document the key flows and patterns you discover.

**Input:** $ARGUMENTS

### Step 1: Scan the Codebase

Read the project structure and source files to understand the codebase. Focus on:

1. **Entry points** — main files, route definitions, server bootstrap
2. **Module boundaries** — how the code is organized (features, layers, domains)
3. **Data flow** — how data moves from user input through the system to storage and back
4. **Middleware/interceptor chains** — request processing pipelines
5. **State management** — how client-side state is structured and updated
6. **Authentication/authorization** — how users are verified and permissions checked
7. **Error handling** — how errors propagate and are handled
8. **External integrations** — third-party APIs, databases, message queues

### Step 2: Identify Diagram-Worthy Flows

A flow deserves a diagram when it:
- Has **3 or more steps** that execute in sequence or with branching
- Involves **multiple modules or services** coordinating
- Has **decision points** (if/else, guards, validations) that affect the path
- Would take a developer **more than 30 seconds** to trace by reading code

Do NOT create diagrams for:
- Simple CRUD with no business logic
- Single-file utilities
- Config or setup that doesn't involve a flow

### Step 3: Generate Diagrams

For each identified flow, create a file at \`.claude/memory/diagrams/{name}-flow.md\` with this format:

\`\`\`markdown
# {Flow Name}

\\\`\\\`\\\`mermaid
flowchart TD
    A[Step 1] --> B{Decision?}
    B -->|Yes| C[Step 2a]
    B -->|No| D[Step 2b]
    C --> E[Step 3]
    D --> E
\\\`\\\`\\\`

## Key Details
- {Non-obvious decision or behavior}
- {Important constraint or invariant}
- {Error handling approach}
\`\`\`

**Naming conventions:**
- Use descriptive kebab-case: \`auth-flow.md\`, \`order-processing-flow.md\`, \`websocket-connection-flow.md\`
- Name after what the flow DOES, not what technology it uses
- Suffix with \`-flow.md\`

### Step 4: Report

After generating all diagrams, print a summary:

\`\`\`
Diagrams generated: {count}
Location: .claude/memory/diagrams/

  {name}-flow.md — {one-line description}
  {name}-flow.md — {one-line description}
  ...

These diagrams will be maintained automatically as you develop.
To regenerate from scratch, run /init-diagrams again.
\`\`\`
`;

  return [
    { path: '.claude/commands/commit.md', content: commitContent },
    { path: '.claude/commands/init-diagrams.md', content: initDiagramsContent },
    { path: '.claude/commands/pr.md', content: prContent },
    { path: '.claude/commands/prd.md', content: prdContent },
    { path: '.claude/commands/progress.md', content: progressContent },
    { path: '.claude/commands/retro.md', content: retroContent },
  ];
}

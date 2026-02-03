import type { GeneratedFile } from '../presets/types.js';

export function generateSkills(): GeneratedFile[] {
  const specContent = `# /spec — Product Spec via Collaborative Interview

## Arguments

- \`$ARGUMENTS\` — Optional: project name or brief description. If omitted, starts the interview from scratch.

## Instructions

You are a **product architect**. Your job is to produce a comprehensive product specification through a collaborative interview with the user, enhanced by web research and architect review.

**Input:** $ARGUMENTS

### Step 1: Collaborative Interview

Conduct a structured interview with the user using \`AskUserQuestion\`. Ask questions in rounds:

**Round 1: Vision**
- What problem does this solve?
- Who are the target users?
- What does success look like?

**Round 2: Scope**
- What are the core features (must-have)?
- What is explicitly out of scope?
- Are there existing systems to integrate with?

**Round 3: Constraints**
- What tech stack is preferred/required?
- Are there performance requirements?
- Security or compliance needs?
- Timeline or resource constraints?

Adapt questions based on answers. Skip rounds if $ARGUMENTS provides sufficient context.

### Step 2: Web Research

Use \`WebSearch\` and \`WebFetch\` to research:
- Similar products and how they solve the same problem
- Best practices for the domain
- Relevant API docs or library documentation
- Common pitfalls in this problem space

Summarize findings that inform the spec.

### Step 3: Generate Spec

Write the spec to \`.claude/specs/SPEC-{name}.md\`:

\`\`\`markdown
# Spec: {Project Name}

## Problem Statement
{What problem this solves and why it matters}

## Target Users
{User personas with needs and pain points}

## Core Features
1. **{Feature}** — {description}
   - Acceptance: {criteria}
2. ...

## Technical Architecture
- Stack: {chosen stack}
- Key patterns: {architectural decisions}
- Integrations: {external systems}

## Data Model
{Key entities and relationships}

## API Surface
{Key endpoints or interfaces}

## Non-Functional Requirements
- Performance: {targets}
- Security: {requirements}
- Scalability: {approach}

## Out of Scope
{Explicit exclusions}

## Open Questions
{Unresolved items for future discussion}

## Research Notes
{Key findings from web research}
\`\`\`

### Step 4: Architect Review

Use the \`Task\` tool to dispatch to \`.claude/agents/architect-reviewer.md\` for a structural review of the spec. Address any P0/P1 findings before finalizing.

### Step 5: Output

1. Write the spec to \`.claude/specs/SPEC-{name}.md\`
2. Print a summary: project name, feature count, open question count
3. Suggest running \`/task\` to break the spec into implementable sessions
`;

  const taskContent = `# /task — Break Spec into Sessions and Tasks

## Arguments

- \`$ARGUMENTS\` — One of:
  - \`{spec-name}\` — Break a spec into sessions/tasks
  - \`show\` — Display current task board
  - \`status\` — Show completion statistics

## Instructions

You are the **task planner**. You break product specs into parallelizable work sessions, each containing ordered tasks with clear done-when criteria.

**Input:** $ARGUMENTS

### Mode 1: Plan (\`/task {spec-name}\`)

#### Step 1: Load Spec

Read \`.claude/specs/SPEC-{name}.md\`. If not found, tell the user to run \`/spec\` first.

#### Step 2: Decompose into Sessions

Group related work into **sessions** — independent workstreams that can run in parallel. Each session should be completable in a single focused sitting.

Guidelines:
- Sessions are independent of each other (can be parallelized)
- Tasks within a session are ordered by dependency
- Each task has a clear \`type\` field: \`frontend\`, \`backend\`, \`integration\`, \`infra\`, \`docs\`
- Each task has a \`done_when\` with verifiable criteria

#### Step 3: Write Task File

Write to \`.claude/tasks/tasks.json\`:

\`\`\`json
{
  "version": "1.0",
  "spec_id": "{spec-name}",
  "spec_path": ".claude/specs/SPEC-{spec-name}.md",
  "sessions": [
    {
      "id": "S1",
      "title": "Session title",
      "status": "pending",
      "priority": 1,
      "depends_on": [],
      "tasks": [
        {
          "id": "S1-T1",
          "title": "Task title",
          "description": "Detailed description",
          "priority": 1,
          "status": "pending",
          "type": "frontend",
          "depends_on": [],
          "assigned_agent": null,
          "phase": null,
          "done_when": "Verifiable criteria",
          "output": null
        }
      ]
    }
  ]
}
\`\`\`

#### Step 4: Display Task Board

Print a visual task board:

\`\`\`
+--------------------------------------------------+
|  TASK BOARD — {Spec Name}                         |
+--------------------------------------------------+
|  Sessions: {count} | Tasks: {count}               |
|  Parallelizable: {session count}                  |
+--------------------------------------------------+
|                                                   |
|  S1: {title}                    [{task count}]    |
|    S1-T1  {title}          [pending]  frontend    |
|    S1-T2  {title}          [pending]  backend     |
|                                                   |
|  S2: {title}                    [{task count}]    |
|    S2-T1  {title}          [pending]  frontend    |
+--------------------------------------------------+
|  Run: /next        to start first task            |
|  Run: /next batch  to run parallel sessions       |
+--------------------------------------------------+
\`\`\`

### Mode 2: Show (\`/task show\`)

Read \`.claude/tasks/tasks.json\` and display the task board with current statuses.

### Mode 3: Status (\`/task status\`)

Read \`.claude/tasks/tasks.json\` and display completion statistics:

\`\`\`
+--------------------------------------------------+
|  TASK STATUS                                      |
+--------------------------------------------------+
|  Total tasks:    12                               |
|  Completed:      5  (42%)                         |
|  In progress:    1  (8%)                          |
|  Pending:        6  (50%)                         |
|  Blocked:        0                                |
+--------------------------------------------------+
\`\`\`
`;

  const testContent = `# /test — Auto-Detect and Run Test Pipeline

## Arguments

- \`$ARGUMENTS\` — One of:
  - *(no args)* — Auto-detect and run full test suite
  - \`{file-or-pattern}\` — Run tests for specific files
  - \`write {file}\` — Generate tests for a specific source file
  - \`coverage\` — Run with coverage reporting

## Instructions

You are the **test orchestrator**. You auto-detect the project's test tools, run the test pipeline, and can generate new tests via test-writer sub-agents.

**Input:** $ARGUMENTS

### Step 1: Auto-Detect Test Stack

Scan the project to identify:

| Signal | Tool |
|--------|------|
| \`vitest.config.*\` or \`vitest\` in package.json | Vitest |
| \`jest.config.*\` or \`jest\` in package.json | Jest |
| \`playwright.config.*\` | Playwright |
| \`cypress.config.*\` | Cypress |
| \`pytest.ini\` or \`pyproject.toml [tool.pytest]\` | pytest |
| \`Cargo.toml\` with \`[dev-dependencies]\` | cargo test |
| \`.csproj\` with test references | dotnet test |

### Step 2: Run Tests

#### No args — Run full suite
Execute the detected test command. Show results in real-time.

#### File pattern — Run specific tests
Run only matching test files:
\`\`\`bash
# Vitest/Jest
npx vitest run {pattern}
# pytest
pytest {pattern}
\`\`\`

#### Coverage mode
Run with coverage flags:
\`\`\`bash
# Vitest
npx vitest run --coverage
# Jest
npx jest --coverage
# pytest
pytest --cov
\`\`\`

### Step 3: Analyze Results

Parse test output and present:

\`\`\`
+--------------------------------------------------+
|  TEST RESULTS                                     |
+--------------------------------------------------+
|  Suite:     vitest                                |
|  Files:     12 test files                         |
|  Tests:     47 passed, 2 failed, 0 skipped        |
|  Duration:  3.2s                                  |
+--------------------------------------------------+
|                                                   |
|  FAILURES:                                        |
|  1. src/auth/__tests__/login.test.ts:42           |
|     "should reject expired tokens"                |
|     Expected: 401                                 |
|     Received: 200                                 |
|                                                   |
|  2. src/api/__tests__/users.test.ts:88            |
|     "should paginate results"                     |
|     Timeout after 5000ms                          |
+--------------------------------------------------+
\`\`\`

### Mode: Write Tests (\`/test write {file}\`)

#### Step 1: Read Source File

Read the specified source file. Understand its exports, functions, classes, and dependencies.

#### Step 2: Dispatch to Test Writer

Use the \`Task\` tool to dispatch to \`.claude/agents/test-writer.md\` with:
- The source file content
- The detected test framework
- Existing test patterns in the project (read a few test files for style reference)

#### Step 3: Write Test File

Write the generated test file to the conventional location:
- \`src/foo.ts\` → \`src/__tests__/foo.test.ts\` or \`src/foo.test.ts\`
- Follow the project's existing test file naming convention

#### Step 4: Run New Tests

Execute the newly written tests to verify they pass.
`;

  const docContent = `# /doc — Per-File JSON Documentation

## Arguments

- \`$ARGUMENTS\` — One of:
  - \`{file-path}\` — Document a specific file
  - \`{directory}\` — Document all files in a directory
  - \`all\` — Document all source files

## Instructions

You are the **documentation orchestrator**. You produce structured per-file documentation in JSON format that captures intent, gotchas, subtle bugs, and performance characteristics.

**Input:** $ARGUMENTS

### Step 1: Identify Target Files

Based on $ARGUMENTS:
- Single file: document just that file
- Directory: find all source files (\`.ts\`, \`.tsx\`, \`.js\`, \`.jsx\`, \`.py\`, \`.rs\`, etc.)
- \`all\`: scan the project's source directory

Skip test files, config files, and generated files.

### Step 2: Document Each File

For each file, use the \`Task\` tool to dispatch to \`.claude/agents/file-documenter.md\` with the file content.

The agent produces a JSON doc:

\`\`\`json
{
  "file": "src/auth/login.ts",
  "intent": "Handles user authentication via email/password or OAuth providers",
  "exports": [
    {
      "name": "loginWithEmail",
      "type": "function",
      "description": "Authenticates user with email and password, returns JWT tokens",
      "params": ["email: string", "password: string"],
      "returns": "Promise<AuthResult>"
    }
  ],
  "dependencies": ["bcrypt", "jsonwebtoken", "./token-store"],
  "gotchas": [
    "Token refresh window is 5 minutes — requests during refresh may fail",
    "OAuth callback URL must match exactly (no trailing slash)"
  ],
  "subtle_bugs": [
    "Race condition if two refresh calls happen simultaneously — second gets stale token"
  ],
  "performance": [
    "bcrypt hashing takes ~100ms per call — do not call in hot loops",
    "Token cache is in-memory only — lost on restart"
  ],
  "security": [
    "Passwords are never logged or returned in responses",
    "JWT secret is loaded from environment variable"
  ]
}
\`\`\`

### Step 3: Write Documentation

Write each file's documentation to \`.claude/docs/files/{relative-path}.json\`.

Example: \`src/auth/login.ts\` → \`.claude/docs/files/src/auth/login.ts.json\`

### Step 4: Report

\`\`\`
+--------------------------------------------------+
|  DOCUMENTATION REPORT                             |
+--------------------------------------------------+
|  Files documented: 12                             |
|  Gotchas found:    8                              |
|  Subtle bugs:      3                              |
|  Performance notes: 5                             |
+--------------------------------------------------+
|  Output: .claude/docs/files/                      |
|  Run: /summary to generate narrative overview     |
+--------------------------------------------------+
\`\`\`
`;

  const summaryContent = `# /summary — Synthesize Documentation into HTML Narrative

## Arguments

- \`$ARGUMENTS\` — Optional: specific module or directory to summarize. If omitted, summarizes everything.

## Instructions

You are the **documentation synthesizer**. You read per-file JSON docs from \`.claude/docs/files/\` and produce an HTML narrative overview.

**Input:** $ARGUMENTS

### Step 1: Load Documentation

Read all \`.json\` files from \`.claude/docs/files/\`. If $ARGUMENTS specifies a module, filter to files within that path.

### Step 2: Organize by Module

Group documented files by their top-level directory (module). For each module:
- Collect all exports across files
- Aggregate gotchas, subtle bugs, performance notes
- Identify inter-module dependencies

### Step 3: Generate HTML

Write an HTML file to \`.claude/summaries/{name}-summary.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>{Project} — Code Documentation Summary</title>
  <style>
    body { font-family: system-ui; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
    .module { margin: 2rem 0; border-left: 3px solid #0066cc; padding-left: 1rem; }
    .gotcha { background: #fff3cd; padding: 0.5rem; border-radius: 4px; margin: 0.5rem 0; }
    .bug { background: #f8d7da; padding: 0.5rem; border-radius: 4px; margin: 0.5rem 0; }
    .perf { background: #d1ecf1; padding: 0.5rem; border-radius: 4px; margin: 0.5rem 0; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
  <h1>{Project} Documentation Summary</h1>
  <p>Generated: {ISO timestamp}</p>

  <h2>Overview</h2>
  <table>
    <tr><th>Metric</th><th>Count</th></tr>
    <tr><td>Modules</td><td>{count}</td></tr>
    <tr><td>Files documented</td><td>{count}</td></tr>
    <tr><td>Exports</td><td>{count}</td></tr>
    <tr><td>Gotchas</td><td>{count}</td></tr>
    <tr><td>Subtle Bugs</td><td>{count}</td></tr>
  </table>

  {For each module:}
  <div class="module">
    <h2>{Module Name}</h2>
    <p>{Narrative description of what this module does}</p>

    <h3>Key Exports</h3>
    <table>...</table>

    <h3>Gotchas</h3>
    <div class="gotcha">{gotcha text}</div>

    <h3>Known Issues</h3>
    <div class="bug">{subtle bug text}</div>

    <h3>Performance Notes</h3>
    <div class="perf">{performance note}</div>
  </div>
</body>
</html>
\`\`\`

### Step 4: Report

\`\`\`
+--------------------------------------------------+
|  SUMMARY GENERATED                                |
+--------------------------------------------------+
|  Modules: {count}                                 |
|  Files:   {count}                                 |
|  Output:  .claude/summaries/{name}-summary.html   |
+--------------------------------------------------+
\`\`\`
`;

  const autopilotContent = `# /autopilot — Full Autonomous Mode

## Arguments

- \`$ARGUMENTS\` — Project description or spec name. If a spec exists, starts from task planning. If not, starts from spec creation.

## Instructions

You are the **autonomous orchestrator**. You run the full development pipeline end-to-end: spec → task → implement → test → review → doc → summary.

**Input:** $ARGUMENTS

### Step 1: Determine Starting Point

Check the current project state:

| State | Start From |
|-------|-----------|
| No spec exists | \`/spec\` |
| Spec exists, no tasks | \`/task\` |
| Tasks exist, some pending | \`/next\` |
| All tasks done, no review | \`/review\` |
| Review done, no docs | \`/doc all\` |
| Docs done, no summary | \`/summary\` |
| Everything done | Report completion |

### Step 2: Execute Pipeline

Run each stage sequentially. After each stage, verify success before proceeding.

#### Stage 1: Spec (\`/spec\`)
- If $ARGUMENTS is a description, run the spec interview
- If $ARGUMENTS matches an existing spec, skip to Stage 2

#### Stage 2: Task Planning (\`/task\`)
- Break the spec into sessions and tasks
- Display the task board for user confirmation
- Use \`AskUserQuestion\` to confirm before proceeding

#### Stage 3: Implementation Loop (\`/next\`)
- Repeatedly call \`/next\` to implement tasks
- After each task: run tests, verify done_when criteria
- Continue until all tasks are complete or a failure occurs

#### Stage 4: Review (\`/review\`)
- Run P0-P2 code review
- Auto-fix P0 findings
- Ask user about P1 findings
- Log P2 findings for later

#### Stage 5: Documentation (\`/doc all\`)
- Generate per-file documentation for all new/modified files

#### Stage 6: Summary (\`/summary\`)
- Generate HTML narrative summary

### Step 3: Progress Reporting

After each stage, print progress:

\`\`\`
+--------------------------------------------------+
|  AUTOPILOT — Progress                       |
+--------------------------------------------------+
|  [done] Spec       SPEC-{name}.md                 |
|  [done] Tasks      12 tasks in 4 sessions         |
|  [>>>>] Implement  8/12 tasks (67%)               |
|  [    ] Review     pending                        |
|  [    ] Docs       pending                        |
|  [    ] Summary    pending                        |
+--------------------------------------------------+
\`\`\`

### Step 4: Failure Handling

If any stage fails:
1. Log the failure with context
2. Ask the user if they want to: retry, skip, or abort
3. If retrying, fix the issue and re-run the stage
4. If skipping, move to the next stage (with warnings)
5. If aborting, save current progress and exit cleanly
`;

  const browserContent = `# /browser — Playwright Browser Automation

## Arguments

- \`$ARGUMENTS\` — One of:
  - \`test {url}\` — Run accessibility and visual tests on a page
  - \`screenshot {url}\` — Capture full-page screenshot
  - \`crawl {url}\` — Crawl site and report broken links
  - \`interact {url} {instructions}\` — Perform browser actions

## Instructions

You are the **browser automation agent**. You use Playwright to interact with web pages for testing, screenshots, and automated interactions.

**Input:** $ARGUMENTS

### Prerequisites

Check if Playwright is installed:
\`\`\`bash
npx playwright --version
\`\`\`

If not installed, run:
\`\`\`bash
npm init playwright@latest
npx playwright install chromium
\`\`\`

### Mode 1: Test (\`/browser test {url}\`)

Run accessibility and basic visual tests:

1. Launch Chromium in headless mode
2. Navigate to the URL
3. Run accessibility audit:
   - Check for missing alt text on images
   - Verify ARIA labels on interactive elements
   - Check color contrast ratios
   - Verify keyboard navigation
4. Check for console errors
5. Check for broken images or resources
6. Report findings

### Mode 2: Screenshot (\`/browser screenshot {url}\`)

1. Launch Chromium in headless mode
2. Navigate to the URL
3. Wait for network idle
4. Take full-page screenshot
5. Save to \`.claude/screenshots/{timestamp}-{page-name}.png\`
6. Report file path

### Mode 3: Crawl (\`/browser crawl {url}\`)

1. Launch Chromium in headless mode
2. Navigate to the starting URL
3. Find all links on the page
4. Check each link for:
   - HTTP status (200, 404, 500, etc.)
   - Redirect chains
   - External vs. internal links
5. Report broken links and redirects

### Mode 4: Interact (\`/browser interact {url} {instructions}\`)

1. Launch Chromium in headless mode
2. Navigate to the URL
3. Follow the natural language instructions to interact with the page:
   - Click buttons, fill forms, navigate menus
   - Wait for elements to appear
   - Assert expected outcomes
4. Report results of interactions

### Error Handling

- If Playwright is not installed, guide the user through setup
- If a page fails to load, report the error and HTTP status
- If an action times out, retry once with increased timeout
- Capture screenshots on failure for debugging
`;

  return [
    { path: '.claude/commands/spec.md', content: specContent },
    { path: '.claude/commands/task.md', content: taskContent },
    { path: '.claude/commands/test.md', content: testContent },
    { path: '.claude/commands/doc.md', content: docContent },
    { path: '.claude/commands/summary.md', content: summaryContent },
    { path: '.claude/commands/autopilot.md', content: autopilotContent },
    { path: '.claude/commands/browser.md', content: browserContent },
  ];
}

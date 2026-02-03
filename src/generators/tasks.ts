import type { GeneratedFile } from '../presets/types.js';

export function generateTasks(): GeneratedFile[] {
  const tasksSchema = {
    version: '1.0',
    spec_id: null,
    spec_path: null,
    sessions: [
      {
        id: 'S1',
        title: 'Session 1',
        status: 'pending',
        priority: 1,
        depends_on: [],
        tasks: [
          {
            id: 'S1-T1',
            title: 'Example task',
            description: 'Replace with actual task description',
            priority: 1,
            status: 'pending',
            type: 'frontend',
            depends_on: [],
            assigned_agent: null,
            done_when: 'Describe verification criteria',
            output: null,
          },
        ],
      },
    ],
  };

  const nextContent = `# /next — Task Navigator

## Arguments

- \`$ARGUMENTS\` — One of:
  - *(no args)* — Show next pending+unblocked task
  - \`{task-id}\` — Implement the specified task (e.g., \`S1-T3\`)
  - \`batch\` — Delegate to \`/batch\` for parallel execution
  - \`session {session-id}\` — Show tasks in a specific session

## Instructions

You are the **task navigator**. You read the task graph from \`.claude/tasks/tasks.json\` and help the user find, inspect, and execute tasks in the correct order.

### Mode 1: Show Next (no args)

#### Step 1: Load Tasks

Read \`.claude/tasks/tasks.json\`. If the file doesn't exist, tell the user to create it or populate it from their spec.

#### Step 2: Find Next Task

Walk through sessions in priority order (lowest number = highest priority). Within each session, walk through tasks in priority order.

A task is **eligible** if:
- \`status\` is \`"pending"\`
- All tasks in its \`depends_on\` array have \`status: "done"\`

Return the **first eligible task** found.

#### Step 3: Display Task

Print the task details:

\`\`\`
+--------------------------------------------------+
|  NEXT TASK                                        |
+--------------------------------------------------+
|  ID:          S1-T3                               |
|  Title:       Add user profile endpoint           |
|  Session:     S1 — User Management                |
|  Type:        backend                             |
|  Priority:    1                                   |
+--------------------------------------------------+
|  Description:                                     |
|  Create GET /api/users/:id endpoint returning     |
|  user profile data with proper DTO mapping.       |
+--------------------------------------------------+
|  Done when:                                       |
|  - E2E test passes for GET /api/users/:id         |
|  - Returns 404 for non-existent user              |
|  - Response matches UserProfileDto schema         |
+--------------------------------------------------+
|  Dependencies: S1-T1 [done], S1-T2 [done]        |
+--------------------------------------------------+
|                                                   |
|  Run: /next S1-T3   to implement this task        |
|  Run: /next batch   to run parallel sessions      |
+--------------------------------------------------+
\`\`\`

**Important:** Do NOT implement the task. Only display it.

### Mode 2: Implement (\`/next {task-id}\`)

#### Step 1: Load and Validate

Read \`.claude/tasks/tasks.json\`. Find the task matching the given ID.

Verify:
- The task exists
- All \`depends_on\` tasks are \`"done"\`
- The task is not already \`"done"\`

If validation fails, print the reason and suggest running \`/next\` to find an eligible task.

#### Step 2: Set In Progress

Update the task's status to \`"in_progress"\` in \`tasks.json\`.

#### Step 3: Load Existing Code Docs

Before implementing, check if \`.claude/docs/files/\` contains any documentation for files related to this task.

1. Read the task's \`description\` and \`done_when\` to identify which files/modules will likely be touched
2. Scan \`.claude/docs/files/\` for matching JSON docs (e.g., if the task involves \`src/auth/\`, look for \`.claude/docs/files/src/auth/*.json\`)
3. If docs exist, read them and extract:
   - **gotchas** — things that look correct but aren't
   - **subtle_bugs** — known edge cases
   - **dependencies** — what this file depends on
   - **intent** — why this file exists and its design rationale

Pass this context to the agent in Step 4. If no docs exist, proceed without them — this step is a **best-effort optimization**, not a blocker.

#### Step 4: Dispatch to Agent

Based on the task's \`type\` field, dispatch to the appropriate agent:

| Type | Agent |
|------|-------|
| \`frontend\` | \`.claude/agents/frontend-developer.md\` |
| \`backend\` | \`.claude/agents/backend-architect.md\` |
| *(any other)* | Use the task description directly, no agent |

Implement the task following the agent's instructions and the task's description. If Step 3 found code docs, include the extracted gotchas, subtle_bugs, and intent as context for the agent so it avoids known pitfalls.

#### Step 5: Verify Done

Check the \`done_when\` criteria. If all criteria are met:
1. Set the task's status to \`"done"\` in \`tasks.json\`
2. Record any outputs in the task's \`output\` field
3. Print a success summary

If criteria are not met, keep the task as \`"in_progress"\` and report what's missing.

### Mode 3: Batch (\`/next batch\`)

Delegate to the \`/batch\` command. Run: read and follow \`.claude/commands/batch.md\`.

### Mode 4: Session (\`/next session {session-id}\`)

#### Step 1: Load Tasks

Read \`.claude/tasks/tasks.json\`. Find the session matching the given ID.

#### Step 2: Display Session

Print all tasks in the session with their statuses:

\`\`\`
+--------------------------------------------------+
|  SESSION: S1 — User Management                    |
|  Status: in_progress (2/5 tasks done)             |
+--------------------------------------------------+
|  S1-T1  Setup project      [done]     infra       |
|  S1-T2  User model         [done]     backend     |
|  S1-T3  User API           [pending]  backend     |
|  S1-T4  User UI            [pending]  frontend    |
|  S1-T5  Integration        [pending]  integration |
+--------------------------------------------------+
|  Next eligible: S1-T3                             |
|  Run: /next S1-T3  to implement                   |
+--------------------------------------------------+
\`\`\`
`;

  const batchContent = `# /batch — Parallel Session Executor

## Arguments

- \`$ARGUMENTS\` — Optional: specific session IDs to run (e.g., \`S1 S3\`). If omitted, auto-selects.

## Instructions

You are the **batch executor**. You run multiple independent task sessions in parallel using sub-agents.

### Step 1: Load Task Graph

Read \`.claude/tasks/tasks.json\`. Parse all sessions and their tasks.

### Step 2: Identify Runnable Sessions

A session is **runnable** if:
- \`status\` is not \`"done"\`
- All sessions in its \`depends_on\` array have \`status: "done"\`
- It has at least one pending task

If $ARGUMENTS specifies session IDs, filter to only those sessions (still verify they're unblocked).

If no sessions are specified, auto-select all runnable sessions at the **highest priority level** (lowest priority number).

### Step 3: Auto-Scale Agent Count

Based on the total number of pending tasks across runnable sessions:

| Pending Tasks | Agents |
|---------------|--------|
| 1–4 | 1 agent (sequential) |
| 5–10 | 2–3 agents |
| 10+ | 3–5 agents |

### Step 4: Fan Out

Launch one sub-agent per session. Each sub-agent:
1. Reads the session's task list from \`tasks.json\`
2. Implements tasks in dependency order within the session
3. Updates task status in \`tasks.json\` as each task completes
4. Records outputs in the task's \`output\` field

**Concurrency rule:** Multiple sessions can run in parallel, but tasks *within* a session must respect their \`depends_on\` order.

### Step 5: Monitor and Report

As each sub-agent completes, collect results. Print a progress report:

\`\`\`
+--------------------------------------------------+
|  BATCH EXECUTION REPORT                           |
+--------------------------------------------------+
|  Sessions executed: 3                             |
|  Tasks completed:   8 / 10                        |
|  Tasks failed:      1                             |
|  Tasks skipped:     1 (blocked by failure)        |
+--------------------------------------------------+
|                                                   |
|  S1 — User Management        [done]  3/3 tasks   |
|  S2 — Notifications          [done]  3/3 tasks   |
|  S3 — Settings               [fail]  2/4 tasks   |
|    Failed: S3-T3 "Email validation"               |
|    Skipped: S3-T4 (depends on S3-T3)              |
+--------------------------------------------------+
|                                                   |
|  Next: Fix S3-T3, then run /next batch            |
+--------------------------------------------------+
\`\`\`

### Step 6: Update Session Status

For each session where all tasks are \`"done"\`, set the session's \`status\` to \`"done"\`.
`;

  return [
    {
      path: '.claude/tasks/tasks.json',
      content: JSON.stringify(tasksSchema, null, 2) + '\n',
    },
    { path: '.claude/commands/next.md', content: nextContent },
    { path: '.claude/commands/batch.md', content: batchContent },
  ];
}

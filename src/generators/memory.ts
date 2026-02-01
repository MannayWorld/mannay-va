import type { GeneratedFile } from '../presets/types.js';

export function generateMemory(): GeneratedFile[] {
  return [
    {
      path: '.claude/memory/summaries.md',
      content: `# Session Summaries

## Format
- **Phase X — [Title]**: Brief summary of what was accomplished, key decisions, blockers.

## Entries
<!-- Append summaries here after each feature chunk -->
`,
    },
    {
      path: '.claude/memory/decisions.md',
      content: `# Architecture Decisions

## Format
- **ADR-XXX — [Title]**: Decision, context, consequences.

## Decisions
<!-- Record key decisions and their reasoning below -->
`,
    },
    {
      path: '.claude/memory/tasks.json',
      content: JSON.stringify(
        { storyId: null, features: [], current_phase: null, context_for_next: '' },
        null,
        2,
      ) + '\n',
    },
    {
      path: '.claude/memory/session-log.txt',
      content: `# Session Log
# Auto-appended by Claude after each session
# Format: [ISO timestamp] Phase X — short description
`,
    },
    {
      path: '.claude/memory/diagrams/auth-flow.md',
      content: `# Authentication Flow

\`\`\`mermaid
flowchart TD
    A[User visits /login] --> B{Has valid JWT?}
    B -->|Yes| C[Redirect to /dashboard]
    B -->|No| D[Show login form]
    D --> E[User submits credentials]
    E --> F{Valid credentials?}
    F -->|Yes| G[Generate JWT + Refresh token]
    G --> H[Store in httpOnly cookie]
    H --> C
    F -->|No| I[Show error, stay on /login]
\`\`\`

## Key Details
- JWT expires in 15 minutes
- Refresh token expires in 7 days
- Tokens stored in httpOnly cookies (not localStorage)
- /api/auth/refresh endpoint for token renewal
`,
    },
    {
      path: '.claude/memory/diagrams/navigation-flow.md',
      content: `# Navigation & Routing Flow

\`\`\`mermaid
flowchart TD
    A[App Entry] --> B{Authenticated?}
    B -->|No| C[/login]
    B -->|Yes| D[/dashboard]
    D --> E[/projects]
    D --> F[/settings]
    E --> G[/projects/:id]
    G --> H[/projects/:id/edit]
    C -->|Login success| D
    F --> I[/settings/profile]
    F --> J[/settings/billing]
\`\`\`

## Key Details
- Protected routes redirect to /login if no valid session
- Navigation state managed via framework router
- Breadcrumbs auto-generated from route hierarchy
`,
    },
    {
      path: '.claude/memory/diagrams/data-fetching-flow.md',
      content: `# Data Fetching Flow

\`\`\`mermaid
flowchart TD
    A[Component mounts] --> B[Call API hook]
    B --> C{Cache valid?}
    C -->|Yes| D[Return cached data]
    C -->|No| E[Fetch from /api endpoint]
    E --> F{Response OK?}
    F -->|Yes| G[Update cache]
    G --> D
    F -->|401| H[Refresh token]
    H --> I{Refresh OK?}
    I -->|Yes| E
    I -->|No| J[Redirect to /login]
    F -->|Other error| K[Show error state]
\`\`\`

## Key Details
- All API calls go through a central fetch wrapper
- Automatic retry with token refresh on 401
- Cache invalidation on mutations
- Loading and error states handled per-component
`,
    },
  ];
}

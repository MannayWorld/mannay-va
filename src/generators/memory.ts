import type { GeneratedFile, ScaffoldOptions } from '../presets/types.js';

export function generateMemory(_options: ScaffoldOptions): GeneratedFile[] {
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
      path: '.claude/memory/diagrams/.gitkeep',
      content: `# Architecture diagrams directory
# Mermaid flowcharts are created and maintained by Claude as it works.
# Run /init-diagrams on an existing codebase to generate initial diagrams.
`,
    },
  ];
}

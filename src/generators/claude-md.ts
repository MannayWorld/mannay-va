import type { Preset, ScaffoldOptions, GeneratedFile } from '../presets/types.js';

export function generateClaudeMd(preset: Preset, options: ScaffoldOptions, selectedDocs: string[] = []): GeneratedFile {
  const lines: string[] = [];

  // Project heading
  lines.push(`# Project: ${options.projectName}`);
  lines.push('');
  lines.push('> TODO: Add a brief project description here.');
  lines.push('');

  // Stack
  lines.push('## Stack');
  lines.push(`${preset.displayName}, ${preset.language}, ${preset.packageManager}, ${preset.testFramework}`);
  lines.push('');

  // Commands
  lines.push('## Commands');
  lines.push(`- \`${preset.commands.dev}\` — Dev server`);
  lines.push(`- \`${preset.commands.test}\` — Run tests (prefer single file for speed)`);
  lines.push(`- \`${preset.commands.lint}\` — Lint with auto-fix`);
  if (preset.commands.typecheck) {
    lines.push(`- \`${preset.commands.typecheck}\` — Type checks`);
  }
  lines.push(`- \`${preset.commands.build}\` — Production build`);
  lines.push('');

  // Coding Standards
  lines.push('## Coding Standards');
  for (const standard of preset.codingStandards) {
    lines.push(`- ${standard}`);
  }
  lines.push('');

  // Architecture
  lines.push('## Architecture');
  for (const item of preset.architecture) {
    lines.push(`- \`${item}\``);
  }
  lines.push('@docs/architecture.md for detailed diagrams');
  lines.push('');

  // Anti-Patterns - note IMPORTANT annotation per PRD
  lines.push('## Anti-Patterns (IMPORTANT — ABSOLUTE RULES)');
  for (const pattern of preset.antiPatterns) {
    lines.push(`- ${pattern}`);
  }
  lines.push('');

  // Memory Protocol
  lines.push('## Memory Protocol');
  lines.push('- After each feature chunk → append summary to `.claude/memory/summaries.md`');
  lines.push('- Update `.claude/memory/tasks.json` with passes: true/false');
  lines.push('- End each session with "summarize for next session"');
  lines.push('- Sub-agents write reports to `.claude/temp/`');
  lines.push('');

  // Diagram Maintenance Protocol
  lines.push('## Diagram Maintenance (IMPORTANT)');
  lines.push('Diagrams in `.claude/memory/diagrams/` are the architectural memory of this project. Maintain them like an engineer maintains documentation.');
  lines.push('');
  lines.push('### When to create a diagram');
  lines.push('- You implement a flow with 3+ steps (auth, data pipeline, request lifecycle, state management, etc.)');
  lines.push('- You discover an undocumented flow while reading existing code');
  lines.push('- A feature involves coordination between multiple modules or services');
  lines.push('');
  lines.push('### When to update a diagram');
  lines.push('- You modify code that is documented in an existing diagram');
  lines.push('- You add a new step, branch, or error path to an existing flow');
  lines.push('- You refactor or rename modules referenced in a diagram');
  lines.push('');
  lines.push('### Format');
  lines.push('- One Mermaid `flowchart TD` per file in `.claude/memory/diagrams/{name}-flow.md`');
  lines.push('- Include a `## Key Details` section with bullet points for non-obvious decisions');
  lines.push('- Name files descriptively: `auth-flow.md`, `order-processing-flow.md`, `websocket-connection-flow.md`');
  lines.push('');
  lines.push('### On existing codebases');
  lines.push('- Run `/init-diagrams` after scaffolding to analyze the codebase and generate initial diagrams');
  lines.push('');

  // Documentation Protocol - note IMPORTANT annotation
  lines.push('## Documentation Protocol (IMPORTANT)');
  lines.push('- ALWAYS update relevant README sections when adding new features');
  lines.push('- ALWAYS update API docs when changing endpoints');
  lines.push('- ALWAYS update Mermaid diagrams when changing flows they document');
  lines.push('- ALWAYS update CHANGELOG.md with user-facing changes');
  lines.push('- After modifying a module, check if its docs are still accurate');
  lines.push('- New components need: JSDoc comments, usage example');
  lines.push('');

  // Architecture Diagrams
  lines.push('## Architecture Diagrams');
  lines.push('All diagrams live in `.claude/memory/diagrams/`. Read all `*.md` files in that directory before starting work to understand existing flows.');
  lines.push('');

  // Domain Knowledge - NEW per PRD
  lines.push('## Domain Knowledge');
  lines.push('- **Personas**: TODO: Define user personas (e.g., Admins manage X, Users browse/do Y)');
  lines.push('- **Concepts**: TODO: Define domain concepts (e.g., Orders state machine: pending → paid → shipped)');
  lines.push('- **Business Rules**: TODO: Define business rules (e.g., Free shipping > $50, max 10 items)');
  lines.push('');

  // Agent-Friendly Code Guidelines
  lines.push('## Agent-Friendly Code Guidelines');
  lines.push('- Functions < 100 lines (decompose if longer)');
  lines.push('- Descriptive names (getUserById, not getUser or gUBI)');
  lines.push('- Comments explain WHY decisions were made, not WHAT code does');
  lines.push('- Max 3 levels of nesting (extract to helper functions)');
  lines.push('- No magic numbers — use named constants');
  lines.push('');

  // Skills (Framework-Agnostic Workflows)
  lines.push('## Skills (Framework-Agnostic Workflows)');
  lines.push('- `/spec` — Product specs via collaborative interview + web research + architect review');
  lines.push('- `/task` — Break specs into parallelizable sessions/tasks');
  lines.push('- `/next` — Pick and implement next task/session');
  lines.push('- `/test` — Auto-detect tools, run tests, write tests');
  lines.push('- `/review` — Multi-agent P0-P2 code review');
  lines.push('- `/doc` — Per-file JSON documentation');
  lines.push('- `/summary` — Synthesize docs into HTML narrative');
  lines.push('- `/autopilot` — Full autonomous mode (spec→task→next→test→review→doc→summary)');
  lines.push('- `/browser` — Playwright browser automation');
  lines.push('- `/add-skill` — Add new skills dynamically');
  lines.push('- `/compress-docs` — Compress docs into agent-optimized format');
  lines.push('');

  // Code Docs
  lines.push('## Code Docs');
  lines.push('Per-file documentation lives in `.claude/docs/files/` as JSON files.');
  lines.push('Each file captures: intent, exports, gotchas, subtle_bugs, performance, security.');
  lines.push('Run `/doc {file}` to document a file, or `/doc all` for the entire codebase.');
  lines.push('Run `/summary` to generate an HTML narrative from all per-file docs.');
  lines.push('');

  // Docs Index / AGENTS.md - dynamic from selectedDocs
  lines.push('## [Docs Index] (AGENTS.md Embedded)');
  lines.push('IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning.');
  if (selectedDocs.length > 0) {
    lines.push(`|root: ./.claude-docs`);
    lines.push(`|${selectedDocs.map((d) => `${d}.md`).join(',')}`);
  } else if (preset.docIndex) {
    lines.push(preset.docIndex);
  } else {
    lines.push('');
    lines.push('> TODO: Add compressed doc index for your framework here.');
    lines.push('> For Next.js: run `npx @next/codemod@canary agents-md` to generate.');
    lines.push('> For other frameworks: compress key API docs to ~8KB index.');
  }
  lines.push('');

  // Auto-Update Rules for post-commit agent
  lines.push('## Auto-Update Rules (for post-commit agent)');
  lines.push('');
  lines.push('### Trigger → Action mapping:');
  lines.push('- Any source file changed → Check if the change affects a flow documented in `.claude/memory/diagrams/` and update the relevant diagram');
  lines.push('- New feature implemented → Create a new diagram if the feature introduces a flow with 3+ steps');
  lines.push('- `src/components/**` changed → Check component README, Storybook');
  lines.push('- Any `*.ts` in `src/` → Update `.claude/memory/summaries.md`');
  lines.push('- New exports in `index.ts` → Update API docs');
  lines.push('- `package.json` dependencies changed → Update setup docs');
  lines.push('');

  return {
    path: 'CLAUDE.md',
    content: lines.join('\n'),
  };
}

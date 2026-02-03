import type { Preset } from './types.js';

const BASE_CODING_STANDARDS = [
  'KISS, YAGNI, SOLID — no premature abstraction',
  'Prefer named exports over default exports',
  'Error handling: use Result types or explicit try/catch with meaningful messages',
  'Functions < 100 lines, max 3 nesting levels',
  'No magic numbers — use named constants',
  'Comments explain WHY decisions were made, not WHAT code does',
];

const BASE_ANTI_PATTERNS = [
  'NEVER commit without running tests first',
  'NEVER skip memory writes before /clear',
  'NEVER use magic numbers — use named constants',
  'ALWAYS run tests after code changes',
  'ALWAYS use descriptive names (getUserById, not getUser or gUBI)',
  'ALWAYS decompose functions longer than 100 lines',
];

const MEMORY_PROTOCOL = `## Memory Protocol
- After each feature chunk → append summary to \`.claude/memory/summaries.md\`
- Update \`.claude/memory/tasks.json\` with passes: true/false
- End each session with "summarize for next session"
- For complex flows → update Mermaid in \`.claude/memory/diagrams/[name]-flow.md\``;

const DOC_PROTOCOL = `## Documentation Protocol (IMPORTANT)
- ALWAYS update README when adding new features
- ALWAYS update API docs when changing endpoints
- ALWAYS update Mermaid diagrams when changing flows
- ALWAYS update CHANGELOG.md with user-facing changes
- New components need: JSDoc comments, usage example`;

const AGENT_FRIENDLY = `## Agent-Friendly Code Guidelines
- Functions < 100 lines (decompose if longer)
- Descriptive names (getUserById, not getUser or gUBI)
- Comments explain WHY decisions were made, not WHAT
- Max 3 levels of nesting (extract to helper functions)
- No magic numbers — use named constants`;

export function createBasePreset(overrides?: Partial<Preset>): Preset {
  const base: Preset = {
    name: 'base',
    displayName: 'Generic',
    language: 'typescript',
    packageManager: 'npm',
    commands: {
      dev: 'npm run dev',
      test: 'npm test',
      lint: 'npm run lint',
      typecheck: 'npx tsc --noEmit',
      build: 'npm run build',
    },
    architecture: [
      '/src — Main source code',
      '/tests — Test files',
      '/docs — Documentation',
    ],
    codingStandards: BASE_CODING_STANDARDS,
    antiPatterns: BASE_ANTI_PATTERNS,
    securityRules: [
      'NEVER expose internal IDs in responses — use UUIDs',
      'NEVER trust client input — validate everything server-side',
      'NEVER log sensitive data (passwords, tokens, PII)',
      'ALWAYS use parameterized queries — no string concatenation',
      'ALWAYS sanitize user input before rendering (XSS prevention)',
    ],
    testFramework: 'vitest',
    fileExtensions: ['.ts', '.tsx'],
    sourceDir: 'src',
    rulesFiles: [],
    additionalClaude: [MEMORY_PROTOCOL, DOC_PROTOCOL, AGENT_FRIENDLY].join('\n\n'),
  };

  if (!overrides) return base;

  return {
    ...base,
    ...overrides,
    commands: { ...base.commands, ...overrides.commands },
    codingStandards: overrides.codingStandards
      ? [...base.codingStandards, ...overrides.codingStandards]
      : base.codingStandards,
    antiPatterns: overrides.antiPatterns
      ? [...base.antiPatterns, ...overrides.antiPatterns]
      : base.antiPatterns,
    additionalClaude: overrides.additionalClaude
      ? base.additionalClaude + '\n\n' + overrides.additionalClaude
      : base.additionalClaude,
  };
}

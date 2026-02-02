import { describe, it, expect } from 'vitest';
import { generateClaudeMd } from '../../src/generators/claude-md.js';
import type { Preset, ScaffoldOptions } from '../../src/presets/types.js';

function mockPreset(overrides?: Partial<Preset>): Preset {
  return {
    name: 'test', displayName: 'Test App Framework', language: 'typescript', packageManager: 'npm',
    commands: { dev: 'npm run dev', test: 'npm test', lint: 'npm run lint', typecheck: 'npx tsc --noEmit', build: 'npm run build' },
    architecture: ['/src — Source code', '/tests — Test files'], codingStandards: ['Use strict TypeScript', 'Prefer const'],
    antiPatterns: ['NEVER use any', 'NEVER use console.log in production'],
    securityRules: ['ALWAYS validate input'], testFramework: 'vitest', fileExtensions: ['.ts', '.tsx'],
    sourceDir: 'src', rulesFiles: [], additionalClaude: '',
    ...overrides,
  };
}

function mockOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'test', projectName: 'My Test App', targetDir: '/tmp/test',
    includeCompound: true, includeLaunchd: false, includeHooks: true,
    includeScripts: true, dryRun: false, force: false,
    stateManagement: 'none', backend: 'none', orm: 'none',
    ...overrides,
  };
}

describe('generateClaudeMd', () => {
  it('should return a GeneratedFile with path CLAUDE.md', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.path).toBe('CLAUDE.md');
  });

  it('should include the project name heading', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions({ projectName: 'Super App' }));
    expect(result.content).toContain('# Project: Super App');
  });

  it('should include Stack section as inline list', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Stack');
    expect(result.content).toContain('Test App Framework, typescript, npm, vitest');
  });

  it('should include Commands section with descriptions', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Commands');
    expect(result.content).toContain('`npm run dev` — Dev server');
    expect(result.content).toContain('`npm test` — Run tests');
    expect(result.content).toContain('`npm run lint` — Lint with auto-fix');
    expect(result.content).toContain('`npx tsc --noEmit` — Type checks');
    expect(result.content).toContain('`npm run build` — Production build');
  });

  it('should include Coding Standards section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Coding Standards');
    expect(result.content).toContain('Use strict TypeScript');
    expect(result.content).toContain('Prefer const');
  });

  it('should include Architecture section with docs reference', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Architecture');
    expect(result.content).toContain('/src — Source code');
    expect(result.content).toContain('@docs/architecture.md for detailed diagrams');
  });

  it('should include Anti-Patterns with IMPORTANT annotation', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Anti-Patterns (IMPORTANT — ABSOLUTE RULES)');
    expect(result.content).toContain('NEVER use any');
  });

  it('should include Memory Protocol section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Memory Protocol');
    expect(result.content).toContain('.claude/memory/summaries.md');
    expect(result.content).toContain('.claude/memory/tasks.json');
  });

  it('should include Documentation Protocol (IMPORTANT) section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Documentation Protocol (IMPORTANT)');
    expect(result.content).toContain('ALWAYS update relevant README sections');
  });

  it('should include Architecture Diagrams section pointing to diagrams directory', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Architecture Diagrams');
    expect(result.content).toContain('.claude/memory/diagrams/');
    // Should NOT have hardcoded diagram @ references
    expect(result.content).not.toMatch(/@\.claude\/memory\/diagrams\/.*-flow\.md/);
  });

  it('should include Diagram Maintenance protocol', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Diagram Maintenance (IMPORTANT)');
    expect(result.content).toContain('When to create a diagram');
    expect(result.content).toContain('When to update a diagram');
    expect(result.content).toContain('/init-diagrams');
  });

  it('should include Domain Knowledge section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Domain Knowledge');
    expect(result.content).toContain('**Personas**');
    expect(result.content).toContain('**Concepts**');
    expect(result.content).toContain('**Business Rules**');
  });

  it('should include Agent-Friendly Code Guidelines section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Agent-Friendly Code Guidelines');
    expect(result.content).toContain('Functions < 100 lines');
    expect(result.content).toContain('No magic numbers');
  });

  it('should include Docs Index / AGENTS.md section with retrieval-led reasoning note', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## [Docs Index] (AGENTS.md Embedded)');
    expect(result.content).toContain('IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning.');
  });

  it('should show TODO placeholder when no docIndex and no selectedDocs', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('TODO: Add compressed doc index');
  });

  it('should include docIndex content when preset has docIndex and no selectedDocs', () => {
    const result = generateClaudeMd(mockPreset({ docIndex: '### Next.js API Routes\n- GET /api/users' }), mockOptions());
    expect(result.content).toContain('### Next.js API Routes');
    expect(result.content).toContain('GET /api/users');
    expect(result.content).not.toContain('TODO: Add compressed doc index');
  });

  it('should generate dynamic docs index from selectedDocs', () => {
    const selectedDocs = ['nextjs-patterns', 'zustand-state', 'drizzle-repository'];
    const result = generateClaudeMd(mockPreset(), mockOptions(), selectedDocs);
    expect(result.content).toContain('|root: ./.claude-docs');
    expect(result.content).toContain('|nextjs-patterns.md,zustand-state.md,drizzle-repository.md');
    expect(result.content).not.toContain('TODO: Add compressed doc index');
  });

  it('should prefer selectedDocs over docIndex', () => {
    const selectedDocs = ['msw-mocking'];
    const result = generateClaudeMd(mockPreset({ docIndex: 'some doc index' }), mockOptions(), selectedDocs);
    expect(result.content).toContain('|root: ./.claude-docs');
    expect(result.content).toContain('|msw-mocking.md');
    expect(result.content).not.toContain('some doc index');
  });

  it('should include Auto-Update Rules section', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content).toContain('## Auto-Update Rules');
    expect(result.content).toContain('Trigger → Action mapping');
  });

  it('should omit typecheck command when not provided', () => {
    const result = generateClaudeMd(mockPreset({ commands: { dev: 'npm run dev', test: 'npm test', lint: 'npm run lint', build: 'npm run build' } }), mockOptions());
    expect(result.content).not.toContain('Type checks');
  });

  it('should stay at a reasonable length', () => {
    const result = generateClaudeMd(mockPreset(), mockOptions());
    expect(result.content.length).toBeLessThan(10000);
    expect(result.content.length).toBeGreaterThan(100);
  });
});

import { describe, it, expect } from 'vitest';
import { generateCommands } from '../../src/generators/commands.js';
import type { Preset } from '../../src/presets/types.js';

function mockPreset(overrides?: Partial<Preset>): Preset {
  return {
    name: 'test', displayName: 'Test', language: 'typescript', packageManager: 'npm',
    commands: { dev: 'npm run dev', test: 'npm test', lint: 'npm run lint', typecheck: 'npx tsc --noEmit', build: 'npm run build' },
    architecture: ['/src — Source'], codingStandards: ['Use strict'], antiPatterns: ['NEVER use any'],
    securityRules: ['ALWAYS validate input'], testFramework: 'vitest', fileExtensions: ['.ts'],
    sourceDir: 'src', rulesFiles: [], additionalClaude: '## Memory Protocol\nTest',
    ...overrides,
  };
}

const EXPECTED_COMMAND_FILES = [
  'commit.md',
  'implement.md',
  'init-diagrams.md',
  'pr.md',
  'prd.md',
  'progress.md',
  'retro.md',
];

describe('generateCommands', () => {
  it('should return exactly 7 command files', () => {
    const result = generateCommands(mockPreset());
    expect(result).toHaveLength(7);
  });

  it('should have all paths under .claude/commands/', () => {
    const result = generateCommands(mockPreset());
    for (const file of result) {
      expect(file.path).toMatch(/^\.claude\/commands\/.+\.md$/);
    }
  });

  it('should generate all 7 expected command files', () => {
    const result = generateCommands(mockPreset());
    const filenames = result.map((f) => f.path.replace('.claude/commands/', ''));
    for (const expected of EXPECTED_COMMAND_FILES) {
      expect(filenames).toContain(expected);
    }
  });

  it('should not generate story.md or phased-plan.md (replaced by /task)', () => {
    const result = generateCommands(mockPreset());
    const filenames = result.map((f) => f.path.replace('.claude/commands/', ''));
    expect(filenames).not.toContain('story.md');
    expect(filenames).not.toContain('phased-plan.md');
  });

  // --- commit.md ---
  describe('commit.md', () => {
    it('should contain Conventional Commit heading', () => {
      const result = generateCommands(mockPreset());
      const commit = result.find((f) => f.path.endsWith('commit.md'))!;
      expect(commit.content).toContain('# /commit — Phase-Scoped Conventional Commit');
    });

    it('should contain phase scope mappings table', () => {
      const result = generateCommands(mockPreset());
      const commit = result.find((f) => f.path.endsWith('commit.md'))!;
      expect(commit.content).toContain('`ui`');
      expect(commit.content).toContain('`repository`');
      expect(commit.content).toContain('`integration`');
    });

    it('should contain conventional commits format example', () => {
      const result = generateCommands(mockPreset());
      const commit = result.find((f) => f.path.endsWith('commit.md'))!;
      expect(commit.content).toContain('feat(ui): add TaskCard and TaskList components');
    });
  });

  // --- implement.md ---
  describe('implement.md', () => {
    it('should contain Phase Dispatcher heading', () => {
      const result = generateCommands(mockPreset());
      const implement = result.find((f) => f.path.endsWith('implement.md'))!;
      expect(implement.content).toContain('# /implement — Phase Dispatcher');
    });

    it('should contain agent file dispatch table', () => {
      const result = generateCommands(mockPreset());
      const implement = result.find((f) => f.path.endsWith('implement.md'))!;
      expect(implement.content).toContain('`.claude/agents/frontend-phase-1.md`');
      expect(implement.content).toContain('`.claude/agents/backend-phase-4.md`');
      expect(implement.content).toContain('`.claude/agents/integration-phase-7.md`');
    });

    it('should contain phase context chaining instructions', () => {
      const result = generateCommands(mockPreset());
      const implement = result.find((f) => f.path.endsWith('implement.md'))!;
      expect(implement.content).toContain('.phase-context.json');
      expect(implement.content).toContain('completedPhases');
      expect(implement.content).toContain('phaseOutputs');
    });
  });

  // --- pr.md ---
  describe('pr.md', () => {
    it('should contain Pull Request heading', () => {
      const result = generateCommands(mockPreset());
      const pr = result.find((f) => f.path.endsWith('pr.md'))!;
      expect(pr.content).toContain('# /pr — Create Pull Request with Phase Breakdown');
    });

    it('should contain gh pr create instruction', () => {
      const result = generateCommands(mockPreset());
      const pr = result.find((f) => f.path.endsWith('pr.md'))!;
      expect(pr.content).toContain('gh pr create');
    });

    it('should contain Phase Breakdown section', () => {
      const result = generateCommands(mockPreset());
      const pr = result.find((f) => f.path.endsWith('pr.md'))!;
      expect(pr.content).toContain('## Phase Breakdown');
    });
  });

  // --- prd.md ---
  describe('prd.md', () => {
    it('should contain Product Requirements Document heading', () => {
      const result = generateCommands(mockPreset());
      const prd = result.find((f) => f.path.endsWith('prd.md'))!;
      expect(prd.content).toContain('# /prd — Generate Product Requirements Document');
    });

    it('should contain required PRD sections', () => {
      const result = generateCommands(mockPreset());
      const prd = result.find((f) => f.path.endsWith('prd.md'))!;
      expect(prd.content).toContain('## Overview');
      expect(prd.content).toContain('## Problem Statement');
      expect(prd.content).toContain('## Core Features');
      expect(prd.content).toContain('## Out of Scope');
    });

    it('should remind user to run /spec or /task next', () => {
      const result = generateCommands(mockPreset());
      const prd = result.find((f) => f.path.endsWith('prd.md'))!;
      expect(prd.content).toContain('/spec');
      expect(prd.content).toContain('/task');
    });
  });

  // --- progress.md ---
  describe('progress.md', () => {
    it('should contain Visual Phase Progress heading', () => {
      const result = generateCommands(mockPreset());
      const progress = result.find((f) => f.path.endsWith('progress.md'))!;
      expect(progress.content).toContain('# /progress — Visual Phase Progress');
    });

    it('should contain ASCII progress bar example', () => {
      const result = generateCommands(mockPreset());
      const progress = result.find((f) => f.path.endsWith('progress.md'))!;
      expect(progress.content).toContain('[################........]');
    });

    it('should contain Next Action recommendations table', () => {
      const result = generateCommands(mockPreset());
      const progress = result.find((f) => f.path.endsWith('progress.md'))!;
      expect(progress.content).toContain('/validate Phase {N}');
      expect(progress.content).toContain('/implement Phase {N+1}');
      expect(progress.content).toContain('/retro');
    });
  });

  // --- retro.md ---
  describe('retro.md', () => {
    it('should contain Feature Retrospective heading', () => {
      const result = generateCommands(mockPreset());
      const retro = result.find((f) => f.path.endsWith('retro.md'))!;
      expect(retro.content).toContain('# /retro — Feature Retrospective');
    });

    it('should contain Delivery Quality and Patterns sections', () => {
      const result = generateCommands(mockPreset());
      const retro = result.find((f) => f.path.endsWith('retro.md'))!;
      expect(retro.content).toContain('Delivery Quality');
      expect(retro.content).toContain('Patterns Observed');
      expect(retro.content).toContain('Suggestions');
    });

    it('should contain Contract Drift analysis', () => {
      const result = generateCommands(mockPreset());
      const retro = result.find((f) => f.path.endsWith('retro.md'))!;
      expect(retro.content).toContain('Contract Drift');
    });
  });
});

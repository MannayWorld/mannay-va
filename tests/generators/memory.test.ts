import { describe, it, expect } from 'vitest';
import { generateMemory } from '../../src/generators/memory.js';
import type { ScaffoldOptions } from '../../src/presets/types.js';

function mockOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'nextjs', projectName: 'Test App', targetDir: '/tmp/test',
    includeCompound: true, includeLaunchd: false, includeHooks: true,
    includeScripts: true, dryRun: false, force: false,
    stateManagement: 'none', backend: 'none', orm: 'none',
    ...overrides,
  };
}

describe('generateMemory', () => {
  it('should generate 5 files (4 memory files + diagrams directory)', () => {
    const result = generateMemory(mockOptions());
    expect(result).toHaveLength(5);
  });

  it('should generate the same files regardless of options', () => {
    const minimal = generateMemory(mockOptions({ preset: 'generic', backend: 'none', orm: 'none', stateManagement: 'none' }));
    const fullStack = generateMemory(mockOptions({ preset: 'nextjs', backend: 'nestjs', orm: 'drizzle', stateManagement: 'zustand' }));
    expect(minimal).toHaveLength(fullStack.length);
    expect(minimal.map(f => f.path)).toEqual(fullStack.map(f => f.path));
  });

  it('should generate summaries.md with structured format', () => {
    const result = generateMemory(mockOptions());
    const summaries = result.find(f => f.path === '.claude/memory/summaries.md');
    expect(summaries).toBeDefined();
    expect(summaries!.content).toContain('# Session Summaries');
    expect(summaries!.content).toContain('## Format');
    expect(summaries!.content).toContain('## Entries');
  });

  it('should generate decisions.md with ADR format', () => {
    const result = generateMemory(mockOptions());
    const decisions = result.find(f => f.path === '.claude/memory/decisions.md');
    expect(decisions).toBeDefined();
    expect(decisions!.content).toContain('# Architecture Decisions');
    expect(decisions!.content).toContain('## Format');
    expect(decisions!.content).toContain('ADR-XXX');
    expect(decisions!.content).toContain('## Decisions');
  });

  it('should generate valid JSON for tasks.json', () => {
    const result = generateMemory(mockOptions());
    const tasks = result.find(f => f.path === '.claude/memory/tasks.json');
    expect(tasks).toBeDefined();
    const parsed = JSON.parse(tasks!.content);
    expect(parsed).toHaveProperty('storyId', null);
    expect(parsed).toHaveProperty('features');
    expect(parsed).toHaveProperty('current_phase', null);
    expect(parsed).toHaveProperty('context_for_next', '');
  });

  it('should generate session-log.txt placeholder', () => {
    const result = generateMemory(mockOptions());
    const sessionLog = result.find(f => f.path === '.claude/memory/session-log.txt');
    expect(sessionLog).toBeDefined();
    expect(sessionLog!.content).toContain('# Session Log');
    expect(sessionLog!.content).toContain('ISO timestamp');
  });

  it('should generate diagrams directory with .gitkeep', () => {
    const result = generateMemory(mockOptions());
    const gitkeep = result.find(f => f.path === '.claude/memory/diagrams/.gitkeep');
    expect(gitkeep).toBeDefined();
    expect(gitkeep!.content).toContain('diagrams');
    expect(gitkeep!.content).toContain('/init-diagrams');
  });

  it('should not generate any diagram files', () => {
    const result = generateMemory(mockOptions({ preset: 'nextjs', backend: 'nestjs', orm: 'drizzle', stateManagement: 'zustand' }));
    const diagrams = result.filter(f => f.path.includes('diagrams/') && !f.path.endsWith('.gitkeep'));
    expect(diagrams).toHaveLength(0);
  });
});

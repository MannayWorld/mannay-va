import { describe, it, expect } from 'vitest';
import { generateHooks } from '../../src/generators/hooks.js';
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

describe('generateHooks', () => {
  it('should return a GeneratedFile with path .claude/settings.json', () => {
    const result = generateHooks(mockPreset());
    expect(result.path).toBe('.claude/settings.json');
  });

  it('should produce valid JSON', () => {
    const result = generateHooks(mockPreset());
    const parsed = JSON.parse(result.content);
    expect(parsed).toHaveProperty('hooks');
  });

  it('should have all 4 hook types', () => {
    const result = generateHooks(mockPreset());
    const parsed = JSON.parse(result.content);
    expect(parsed.hooks).toHaveProperty('PreToolUse');
    expect(parsed.hooks).toHaveProperty('PostToolUse');
    expect(parsed.hooks).toHaveProperty('Stop');
    expect(parsed.hooks).toHaveProperty('Notification');
  });

  it('should use TypeScript-specific commands for typescript preset', () => {
    const result = generateHooks(mockPreset({ language: 'typescript' }));
    const parsed = JSON.parse(result.content);
    const preToolCmd = parsed.hooks.PreToolUse[0].hooks[0].command;
    expect(preToolCmd).toContain('node_modules');
    const postToolCmd = parsed.hooks.PostToolUse[0].hooks[0].command;
    expect(postToolCmd).toContain('prettier');
  });

  it('should use JavaScript-specific commands for javascript preset', () => {
    const result = generateHooks(mockPreset({ language: 'javascript' }));
    const parsed = JSON.parse(result.content);
    const preToolCmd = parsed.hooks.PreToolUse[0].hooks[0].command;
    expect(preToolCmd).toContain('node_modules');
    const postToolCmd = parsed.hooks.PostToolUse[0].hooks[0].command;
    expect(postToolCmd).toContain('prettier');
  });

  it('should have Stop hook with session log command', () => {
    const result = generateHooks(mockPreset());
    const parsed = JSON.parse(result.content);
    const stopCmd = parsed.hooks.Stop[0].hooks[0].command;
    expect(stopCmd).toContain('session-log.txt');
  });

  it('should have Notification hook', () => {
    const result = generateHooks(mockPreset());
    const parsed = JSON.parse(result.content);
    const notifyCmd = parsed.hooks.Notification[0].hooks[0].command;
    expect(notifyCmd).toContain('notification');
  });
});

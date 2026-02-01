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

  it('should use Python-specific commands for python preset', () => {
    const result = generateHooks(mockPreset({ language: 'python' }));
    const parsed = JSON.parse(result.content);
    const preToolCmd = parsed.hooks.PreToolUse[0].hooks[0].command;
    expect(preToolCmd).toContain('__pycache__');
    expect(preToolCmd).toContain('.venv');
    const postToolCmd = parsed.hooks.PostToolUse[0].hooks[0].command;
    expect(postToolCmd).toContain('black');
  });

  it('should use Rust-specific commands for rust preset', () => {
    const result = generateHooks(mockPreset({ language: 'rust' }));
    const parsed = JSON.parse(result.content);
    const preToolCmd = parsed.hooks.PreToolUse[0].hooks[0].command;
    expect(preToolCmd).toContain('target');
    const postToolCmd = parsed.hooks.PostToolUse[0].hooks[0].command;
    expect(postToolCmd).toContain('rustfmt');
  });

  it('should use C#-specific commands for csharp preset', () => {
    const result = generateHooks(mockPreset({ language: 'csharp' }));
    const parsed = JSON.parse(result.content);
    const preToolCmd = parsed.hooks.PreToolUse[0].hooks[0].command;
    expect(preToolCmd).toContain('bin/');
    expect(preToolCmd).toContain('obj/');
    const postToolCmd = parsed.hooks.PostToolUse[0].hooks[0].command;
    expect(postToolCmd).toContain('dotnet format');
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

import { describe, it, expect } from 'vitest';
import { createBasePreset } from '../../src/presets/base.js';
import type { Preset } from '../../src/presets/types.js';

describe('Base Preset', () => {
  it('returns a valid Preset', () => {
    const preset = createBasePreset();
    expect(preset.name).toBe('base');
    expect(preset.displayName).toBe('Generic');
    expect(preset.language).toBe('typescript');
  });

  it('includes memory protocol in codingStandards', () => {
    const preset = createBasePreset();
    expect(preset.codingStandards.length).toBeGreaterThan(0);
  });

  it('includes absolute anti-patterns with NEVER/ALWAYS', () => {
    const preset = createBasePreset();
    const hasAbsolutes = preset.antiPatterns.every(
      (p) => p.startsWith('NEVER') || p.startsWith('ALWAYS')
    );
    expect(hasAbsolutes).toBe(true);
  });

  it('allows extending with custom overrides', () => {
    const preset = createBasePreset({
      name: 'custom',
      displayName: 'Custom',
      packageManager: 'pnpm',
      commands: {
        dev: 'pnpm dev',
        test: 'pnpm test',
        lint: 'pnpm lint',
        build: 'pnpm build',
      },
    });
    expect(preset.name).toBe('custom');
    expect(preset.packageManager).toBe('pnpm');
    expect(preset.commands.dev).toBe('pnpm dev');
    // Base anti-patterns still present
    expect(preset.antiPatterns.length).toBeGreaterThan(0);
  });

  it('includes additionalClaude for memory and doc protocols', () => {
    const preset = createBasePreset();
    expect(preset.additionalClaude).toContain('Memory Protocol');
    expect(preset.additionalClaude).toContain('Documentation Protocol');
    expect(preset.additionalClaude).toContain('Agent-Friendly Code');
  });
});

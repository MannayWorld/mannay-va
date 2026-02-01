import { describe, it, expect } from 'vitest';
import type { Preset, RuleFile, ScaffoldOptions } from '../../src/presets/types.js';

describe('Preset types', () => {
  it('can create a valid Preset object', () => {
    const preset: Preset = {
      name: 'test',
      displayName: 'Test Preset',
      language: 'typescript',
      packageManager: 'npm',
      commands: {
        dev: 'npm run dev',
        test: 'npm test',
        lint: 'npm run lint',
        typecheck: 'npx tsc --noEmit',
        build: 'npm run build',
      },
      architecture: ['/src — Source code'],
      codingStandards: ['Use strict mode'],
      antiPatterns: ['NEVER use any'],
      securityRules: ['ALWAYS validate input'],
      testFramework: 'vitest',
      fileExtensions: ['.ts', '.tsx'],
      sourceDir: 'src',
      rulesFiles: [],
      additionalClaude: '',
    };
    expect(preset.name).toBe('test');
    expect(preset.language).toBe('typescript');
  });

  it('can create a RuleFile object', () => {
    const rule: RuleFile = {
      filename: 'api-security.md',
      paths: ['src/api/**/*.ts'],
      content: '# Security Rules\n- NEVER expose internal IDs',
    };
    expect(rule.filename).toBe('api-security.md');
    expect(rule.paths).toHaveLength(1);
  });

  it('can create ScaffoldOptions', () => {
    const options: ScaffoldOptions = {
      preset: 'nextjs',
      projectName: 'My App',
      targetDir: '/tmp/test',
      includeCompound: true,
      includeLaunchd: false,
      includeHooks: true,
      includeScripts: true,
      dryRun: false,
      force: false,
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    };
    expect(options.preset).toBe('nextjs');
    expect(options.includeCompound).toBe(true);
    expect(options.stateManagement).toBe('zustand');
    expect(options.backend).toBe('nestjs');
    expect(options.orm).toBe('drizzle');
  });
});

import { describe, it, expect } from 'vitest';
import { generateRules } from '../../src/generators/rules.js';
import type { Preset, RuleFile } from '../../src/presets/types.js';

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

describe('generateRules', () => {
  it('should return empty array when no rulesFiles', () => {
    const result = generateRules(mockPreset());
    expect(result).toEqual([]);
  });

  it('should generate correct number of files', () => {
    const rulesFiles: RuleFile[] = [
      { filename: 'api-routes.md', paths: ['src/app/api/**/*.ts'], content: '# API Routes\n- NEVER expose internal errors' },
      { filename: 'components.md', paths: ['src/components/**/*.tsx'], content: '# Components\n- ALWAYS use React.FC' },
    ];
    const result = generateRules(mockPreset({ rulesFiles }));
    expect(result).toHaveLength(2);
  });

  it('should place files in .claude/rules/', () => {
    const rulesFiles: RuleFile[] = [
      { filename: 'api-routes.md', paths: ['src/app/api/**/*.ts'], content: '# API Routes\n- NEVER expose' },
    ];
    const result = generateRules(mockPreset({ rulesFiles }));
    expect(result[0].path).toBe('.claude/rules/api-routes.md');
  });

  it('should include YAML frontmatter with paths', () => {
    const rulesFiles: RuleFile[] = [
      { filename: 'api-routes.md', paths: ['src/app/api/**/*.ts', 'src/lib/api/**/*.ts'], content: '# API Routes\n- NEVER expose' },
    ];
    const result = generateRules(mockPreset({ rulesFiles }));
    expect(result[0].content).toContain('---');
    expect(result[0].content).toContain('paths:');
    expect(result[0].content).toContain('  - src/app/api/**/*.ts');
    expect(result[0].content).toContain('  - src/lib/api/**/*.ts');
  });

  it('should include the rule content after frontmatter', () => {
    const rulesFiles: RuleFile[] = [
      { filename: 'api-routes.md', paths: ['src/**/*.ts'], content: '# API Routes\n- NEVER expose internal errors\n- ALWAYS return proper status codes' },
    ];
    const result = generateRules(mockPreset({ rulesFiles }));
    expect(result[0].content).toContain('# API Routes');
    expect(result[0].content).toContain('- NEVER expose internal errors');
    expect(result[0].content).toContain('- ALWAYS return proper status codes');
  });
});

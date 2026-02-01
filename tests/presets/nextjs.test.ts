import { describe, it, expect } from 'vitest';
import { createNextjsPreset } from '../../src/presets/nextjs.js';

describe('Next.js Preset', () => {
  const preset = createNextjsPreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('nextjs');
    expect(preset.displayName).toBe('Next.js');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('typescript');
    expect(preset.packageManager).toBe('pnpm');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toBe('pnpm dev');
    expect(preset.commands.test).toBe('pnpm test');
    expect(preset.commands.lint).toBe('pnpm lint');
    expect(preset.commands.typecheck).toBe('pnpm typecheck');
    expect(preset.commands.build).toBe('pnpm build');
  });

  it('has Next.js-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toContain('App Router');
    expect(archText).toContain('/src/components');
    expect(archText).toContain('/src/lib');
    expect(archText).toContain('API routes');
  });

  it('has framework-specific coding standards beyond base', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Server Components'),
        expect.stringContaining('App Router patterns'),
      ])
    );
    // Also includes base standards
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([expect.stringContaining('KISS')])
    );
  });

  it('has framework-specific anti-patterns beyond base', () => {
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([
        expect.stringContaining('getServerSideProps'),
        expect.stringContaining('next/router'),
      ])
    );
    // Also includes base anti-patterns
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([expect.stringContaining('NEVER commit')])
    );
  });

  it('has security rules', () => {
    expect(preset.securityRules).toBeDefined();
    expect(preset.securityRules!.length).toBeGreaterThan(0);
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.ts', '.tsx']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('vitest');
  });

  it('has rulesFiles with api-security and frontend-patterns', () => {
    expect(preset.rulesFiles.length).toBeGreaterThanOrEqual(2);
    const filenames = preset.rulesFiles.map((r) => r.filename);
    expect(filenames).toContain('api-security.md');
    expect(filenames).toContain('frontend-patterns.md');
  });

  it('rulesFiles have paths arrays and content', () => {
    for (const rule of preset.rulesFiles) {
      expect(rule.paths.length).toBeGreaterThan(0);
      expect(rule.content.length).toBeGreaterThan(0);
      expect(rule.content).toContain('---');
    }
  });

  it('has additional Server/Client component guidelines in additionalClaude', () => {
    expect(preset.additionalClaude).toContain('Server');
    expect(preset.additionalClaude).toContain('Client');
    // Also includes base protocols
    expect(preset.additionalClaude).toContain('Memory Protocol');
  });
});

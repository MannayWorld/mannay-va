import { describe, it, expect } from 'vitest';
import { createReactPreset } from '../../src/presets/react.js';

describe('React Preset', () => {
  const preset = createReactPreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('react');
    expect(preset.displayName).toBe('React');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('typescript');
    expect(preset.packageManager).toBe('npm');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toBe('npm run dev');
    expect(preset.commands.test).toBe('npm test');
    expect(preset.commands.lint).toBe('npm run lint');
    expect(preset.commands.typecheck).toBe('npx tsc --noEmit');
    expect(preset.commands.build).toBe('npm run build');
  });

  it('has React-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toContain('/src/components');
    expect(archText).toContain('/src/pages');
    expect(archText).toContain('/src/hooks');
    expect(archText).toContain('/src/services');
    expect(archText).toContain('/src/lib');
  });

  it('has framework-specific coding standards beyond base', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('React Router'),
        expect.stringContaining('state management'),
        expect.stringContaining('bundle'),
      ])
    );
    // Also includes base standards
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([expect.stringContaining('KISS')])
    );
  });

  it('has framework-specific anti-patterns beyond base', () => {
    expect(preset.antiPatterns.length).toBeGreaterThan(6); // more than just base
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.ts', '.tsx']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('vitest');
  });

  it('includes base additionalClaude protocols', () => {
    expect(preset.additionalClaude).toContain('Memory Protocol');
    expect(preset.additionalClaude).toContain('Documentation Protocol');
  });
});

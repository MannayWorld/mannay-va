import { describe, it, expect } from 'vitest';
import { createReactNativePreset } from '../../src/presets/react-native.js';

describe('React Native Preset', () => {
  const preset = createReactNativePreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('react-native');
    expect(preset.displayName).toBe('React Native');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('typescript');
    expect(preset.packageManager).toBe('npm');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toBe('npm start');
    expect(preset.commands.test).toBe('npm test');
    expect(preset.commands.lint).toBe('npm run lint');
    expect(preset.commands.typecheck).toBe('npx tsc --noEmit');
    expect(preset.commands.build).toBe('npm run build');
  });

  it('has React Native-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toContain('/src/screens');
    expect(archText).toContain('/src/components');
    expect(archText).toContain('/src/navigation');
    expect(archText).toContain('/src/services');
    expect(archText).toContain('/src/hooks');
  });

  it('has framework-specific coding standards beyond base', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Platform'),
        expect.stringContaining('Navigation'),
      ])
    );
    // Also includes base
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([expect.stringContaining('KISS')])
    );
  });

  it('has framework-specific anti-patterns', () => {
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([
        expect.stringContaining('inline styles'),
        expect.stringContaining('FlatList'),
      ])
    );
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.ts', '.tsx']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('jest');
  });

  it('includes base additionalClaude protocols', () => {
    expect(preset.additionalClaude).toContain('Memory Protocol');
  });
});

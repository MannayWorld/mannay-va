import { describe, it, expect } from 'vitest';
import { createPythonPreset } from '../../src/presets/python.js';

describe('Python Preset', () => {
  const preset = createPythonPreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('python');
    expect(preset.displayName).toBe('Python');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('python');
    expect(preset.packageManager).toBe('pip');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toContain('uvicorn');
    expect(preset.commands.test).toBe('pytest');
    expect(preset.commands.lint).toContain('ruff');
    expect(preset.commands.typecheck).toContain('mypy');
    expect(preset.commands.build).toContain('build');
  });

  it('has Python-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toMatch(/\/src|\/app/);
    expect(archText).toContain('/tests');
    expect(archText).toContain('/docs');
  });

  it('has Python-specific coding standards', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('PEP 8'),
        expect.stringContaining('type hints'),
        expect.stringContaining('docstrings'),
        expect.stringContaining('pathlib'),
      ])
    );
  });

  it('has Python-specific anti-patterns', () => {
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([
        expect.stringContaining('bare except'),
        expect.stringContaining('mutable default'),
        expect.stringContaining('f-strings'),
      ])
    );
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.py']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('pytest');
  });

  it('has rulesFiles with api-security', () => {
    const filenames = preset.rulesFiles.map((r) => r.filename);
    expect(filenames).toContain('api-security.md');
  });

  it('includes base additionalClaude protocols', () => {
    expect(preset.additionalClaude).toContain('Memory Protocol');
  });
});

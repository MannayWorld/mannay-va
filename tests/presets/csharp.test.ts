import { describe, it, expect } from 'vitest';
import { createCsharpPreset } from '../../src/presets/csharp.js';

describe('C# Preset', () => {
  const preset = createCsharpPreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('csharp');
    expect(preset.displayName).toBe('C# / .NET');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('csharp');
    expect(preset.packageManager).toBe('dotnet');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toBe('dotnet run');
    expect(preset.commands.test).toBe('dotnet test');
    expect(preset.commands.lint).toBe('dotnet format');
    expect(preset.commands.typecheck).toBeUndefined();
    expect(preset.commands.build).toBe('dotnet build');
  });

  it('has C#-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toContain('/src');
    expect(archText).toContain('/tests');
    expect(archText).toContain('/docs');
  });

  it('has C#-specific coding standards', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('async/await'),
        expect.stringContaining('nullable reference'),
        expect.stringContaining('PascalCase'),
        expect.stringContaining('dependency injection'),
      ])
    );
  });

  it('has C#-specific anti-patterns', () => {
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Task.Result'),
        expect.stringContaining('using'),
        expect.stringContaining('record types'),
      ])
    );
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.cs']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('xunit');
  });

  it('includes base additionalClaude protocols', () => {
    expect(preset.additionalClaude).toContain('Memory Protocol');
  });
});

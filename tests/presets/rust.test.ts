import { describe, it, expect } from 'vitest';
import { createRustPreset } from '../../src/presets/rust.js';

describe('Rust Preset', () => {
  const preset = createRustPreset();

  it('has correct name and displayName', () => {
    expect(preset.name).toBe('rust');
    expect(preset.displayName).toBe('Rust');
  });

  it('has correct language and packageManager', () => {
    expect(preset.language).toBe('rust');
    expect(preset.packageManager).toBe('cargo');
  });

  it('has correct commands', () => {
    expect(preset.commands.dev).toBe('cargo run');
    expect(preset.commands.test).toBe('cargo test');
    expect(preset.commands.lint).toBe('cargo clippy');
    expect(preset.commands.typecheck).toBeUndefined();
    expect(preset.commands.build).toBe('cargo build --release');
  });

  it('has Rust-specific architecture entries', () => {
    const archText = preset.architecture.join(' ');
    expect(archText).toContain('main.rs');
    expect(archText).toContain('lib.rs');
    expect(archText).toContain('modules');
    expect(archText).toContain('/tests');
  });

  it('has Rust-specific coding standards', () => {
    expect(preset.codingStandards).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Result<T, E>'),
        expect.stringContaining('&str'),
        expect.stringContaining('clippy'),
        expect.stringContaining('///'),
      ])
    );
  });

  it('has Rust-specific anti-patterns', () => {
    expect(preset.antiPatterns).toEqual(
      expect.arrayContaining([
        expect.stringContaining('unwrap()'),
        expect.stringContaining('unsafe'),
        expect.stringContaining('match arms'),
        expect.stringContaining('#[derive]'),
      ])
    );
  });

  it('has correct fileExtensions and sourceDir', () => {
    expect(preset.fileExtensions).toEqual(['.rs']);
    expect(preset.sourceDir).toBe('src');
  });

  it('has correct testFramework', () => {
    expect(preset.testFramework).toBe('cargo test');
  });

  it('includes base additionalClaude protocols', () => {
    expect(preset.additionalClaude).toContain('Memory Protocol');
  });
});

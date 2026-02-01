import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detectFramework } from '../src/detect.js';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const TEST_DIR = join(import.meta.dirname, '..', '.test-detect');

function setup(files: Record<string, string>) {
  mkdirSync(TEST_DIR, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    const filePath = join(TEST_DIR, name);
    mkdirSync(join(filePath, '..'), { recursive: true });
    writeFileSync(filePath, content);
  }
}

describe('detectFramework', () => {
  afterEach(() => {
    rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('detects Next.js from package.json', async () => {
    setup({
      'package.json': JSON.stringify({ dependencies: { next: '16.0.0' } }),
    });
    expect(await detectFramework(TEST_DIR)).toBe('nextjs');
  });

  it('detects React with Vite', async () => {
    setup({
      'package.json': JSON.stringify({
        dependencies: { react: '19.0.0' },
        devDependencies: { vite: '6.0.0' },
      }),
      'vite.config.ts': 'export default {}',
    });
    expect(await detectFramework(TEST_DIR)).toBe('react');
  });

  it('detects React without Vite (CRA)', async () => {
    setup({
      'package.json': JSON.stringify({
        dependencies: { react: '19.0.0', 'react-scripts': '5.0.0' },
      }),
    });
    expect(await detectFramework(TEST_DIR)).toBe('react');
  });

  it('detects React Native', async () => {
    setup({
      'package.json': JSON.stringify({
        dependencies: { 'react-native': '0.76.0' },
      }),
    });
    expect(await detectFramework(TEST_DIR)).toBe('react-native');
  });

  it('detects Python from pyproject.toml', async () => {
    setup({ 'pyproject.toml': '[tool.poetry]\nname = "myapp"' });
    expect(await detectFramework(TEST_DIR)).toBe('python');
  });

  it('detects Python from requirements.txt', async () => {
    setup({ 'requirements.txt': 'flask==3.0.0' });
    expect(await detectFramework(TEST_DIR)).toBe('python');
  });

  it('detects Python from setup.py', async () => {
    setup({ 'setup.py': 'from setuptools import setup' });
    expect(await detectFramework(TEST_DIR)).toBe('python');
  });

  it('detects Rust from Cargo.toml', async () => {
    setup({ 'Cargo.toml': '[package]\nname = "myapp"' });
    expect(await detectFramework(TEST_DIR)).toBe('rust');
  });

  it('detects C# from .csproj', async () => {
    setup({ 'MyApp.csproj': '<Project Sdk="Microsoft.NET.Sdk">' });
    expect(await detectFramework(TEST_DIR)).toBe('csharp');
  });

  it('detects C# from .sln', async () => {
    setup({ 'MyApp.sln': 'Microsoft Visual Studio Solution File' });
    expect(await detectFramework(TEST_DIR)).toBe('csharp');
  });

  it('returns unknown for empty directory', async () => {
    setup({});
    expect(await detectFramework(TEST_DIR)).toBe('unknown');
  });

  it('prioritizes Next.js over plain React', async () => {
    setup({
      'package.json': JSON.stringify({
        dependencies: { next: '16.0.0', react: '19.0.0' },
      }),
    });
    expect(await detectFramework(TEST_DIR)).toBe('nextjs');
  });

  it('prioritizes React Native over plain React', async () => {
    setup({
      'package.json': JSON.stringify({
        dependencies: { 'react-native': '0.76.0', react: '19.0.0' },
      }),
    });
    expect(await detectFramework(TEST_DIR)).toBe('react-native');
  });
});

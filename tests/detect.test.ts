import { describe, it, expect, afterEach } from 'vitest';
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

  it('returns unknown for non-JS projects', async () => {
    setup({ 'Cargo.toml': '[package]\nname = "myapp"' });
    expect(await detectFramework(TEST_DIR)).toBe('unknown');
  });
});

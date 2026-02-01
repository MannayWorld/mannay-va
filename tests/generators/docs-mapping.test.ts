import { describe, it, expect } from 'vitest';
import { resolveSelectedDocs } from '../../src/generators/docs-mapping.js';
import type { ScaffoldOptions } from '../../src/presets/types.js';

function makeOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'nextjs',
    projectName: 'test',
    targetDir: '/tmp/test',
    includeCompound: false,
    includeLaunchd: false,
    includeHooks: true,
    includeScripts: false,
    dryRun: false,
    force: false,
    stateManagement: 'none',
    backend: 'none',
    orm: 'none',
    ...overrides,
  };
}

describe('resolveSelectedDocs', () => {
  it('always includes msw-mocking, vitest-testing, tanstack-query', () => {
    const docs = resolveSelectedDocs(makeOptions({ preset: 'nextjs' }));
    expect(docs).toContain('msw-mocking');
    expect(docs).toContain('vitest-testing');
    expect(docs).toContain('tanstack-query');
  });

  it('includes nextjs-patterns for nextjs preset', () => {
    const docs = resolveSelectedDocs(makeOptions({ preset: 'nextjs' }));
    expect(docs).toContain('nextjs-patterns');
    expect(docs).not.toContain('bff-patterns');
  });

  it('includes bff-patterns for react preset', () => {
    const docs = resolveSelectedDocs(makeOptions({ preset: 'react' }));
    expect(docs).toContain('bff-patterns');
    expect(docs).not.toContain('nextjs-patterns');
  });

  it('includes zustand-state when stateManagement is zustand', () => {
    const docs = resolveSelectedDocs(makeOptions({ stateManagement: 'zustand' }));
    expect(docs).toContain('zustand-state');
  });

  it('excludes zustand-state when stateManagement is none', () => {
    const docs = resolveSelectedDocs(makeOptions({ stateManagement: 'none' }));
    expect(docs).not.toContain('zustand-state');
  });

  it('includes nestjs-architecture and testcontainers when backend is nestjs', () => {
    const docs = resolveSelectedDocs(makeOptions({ backend: 'nestjs' }));
    expect(docs).toContain('nestjs-architecture');
    expect(docs).toContain('testcontainers');
  });

  it('excludes nestjs docs when backend is express', () => {
    const docs = resolveSelectedDocs(makeOptions({ backend: 'express' }));
    expect(docs).not.toContain('nestjs-architecture');
    expect(docs).not.toContain('testcontainers');
  });

  it('excludes nestjs docs when backend is none', () => {
    const docs = resolveSelectedDocs(makeOptions({ backend: 'none' }));
    expect(docs).not.toContain('nestjs-architecture');
  });

  it('includes drizzle-repository when orm is drizzle', () => {
    const docs = resolveSelectedDocs(makeOptions({ orm: 'drizzle' }));
    expect(docs).toContain('drizzle-repository');
  });

  it('excludes drizzle-repository when orm is prisma', () => {
    const docs = resolveSelectedDocs(makeOptions({ orm: 'prisma' }));
    expect(docs).not.toContain('drizzle-repository');
  });

  it('excludes drizzle-repository when orm is none', () => {
    const docs = resolveSelectedDocs(makeOptions({ orm: 'none' }));
    expect(docs).not.toContain('drizzle-repository');
  });

  it('returns full nextjs + zustand + nestjs + drizzle set', () => {
    const docs = resolveSelectedDocs(makeOptions({
      preset: 'nextjs',
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    }));
    expect(docs).toEqual([
      'drizzle-repository',
      'msw-mocking',
      'nestjs-architecture',
      'nextjs-patterns',
      'tanstack-query',
      'testcontainers',
      'vitest-testing',
      'zustand-state',
    ]);
  });

  it('returns minimal set for react with all none', () => {
    const docs = resolveSelectedDocs(makeOptions({
      preset: 'react',
      stateManagement: 'none',
      backend: 'none',
      orm: 'none',
    }));
    expect(docs).toEqual([
      'bff-patterns',
      'msw-mocking',
      'tanstack-query',
      'vitest-testing',
    ]);
  });

  it('returns sorted array', () => {
    const docs = resolveSelectedDocs(makeOptions({
      preset: 'nextjs',
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    }));
    const sorted = [...docs].sort();
    expect(docs).toEqual(sorted);
  });
});

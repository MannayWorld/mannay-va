import { describe, it, expect } from 'vitest';
import { generateSkills } from '../../src/generators/skills.js';

describe('generateSkills', () => {
  it('should return 9 skill files', () => {
    const files = generateSkills();
    expect(files).toHaveLength(9);
  });

  it('should place all files in .claude/skills/', () => {
    const files = generateSkills();
    for (const file of files) {
      expect(file.path).toMatch(/^\.claude\/skills\//);
    }
  });

  it('should have all files end with .md extension', () => {
    const files = generateSkills();
    for (const file of files) {
      expect(file.path).toMatch(/\.md$/);
    }
  });

  it('should have non-empty content in all files', () => {
    const files = generateSkills();
    for (const file of files) {
      expect(file.content.length).toBeGreaterThan(100);
    }
  });

  it('should include bff-patterns.md with Backend-for-Frontend content', () => {
    const files = generateSkills();
    const bff = files.find((f) => f.path === '.claude/skills/bff-patterns.md');
    expect(bff).toBeDefined();
    expect(bff!.content).toContain('Backend-for-Frontend');
    expect(bff!.content).toContain('Shared Types Library');
  });

  it('should include drizzle-repository.md with Drizzle content', () => {
    const files = generateSkills();
    const drizzle = files.find((f) => f.path === '.claude/skills/drizzle-repository.md');
    expect(drizzle).toBeDefined();
    expect(drizzle!.content).toContain('Drizzle');
    expect(drizzle!.content).toContain('Repository Pattern');
  });

  it('should include msw-mocking.md with MSW content', () => {
    const files = generateSkills();
    const msw = files.find((f) => f.path === '.claude/skills/msw-mocking.md');
    expect(msw).toBeDefined();
    expect(msw!.content).toContain('Mock Service Worker');
    expect(msw!.content).toContain('msw');
  });

  it('should include nestjs-architecture.md with NestJS content', () => {
    const files = generateSkills();
    const nestjs = files.find((f) => f.path === '.claude/skills/nestjs-architecture.md');
    expect(nestjs).toBeDefined();
    expect(nestjs!.content).toContain('NestJS');
    expect(nestjs!.content).toContain('Clean Architecture');
  });

  it('should include nextjs-patterns.md with Next.js content', () => {
    const files = generateSkills();
    const nextjs = files.find((f) => f.path === '.claude/skills/nextjs-patterns.md');
    expect(nextjs).toBeDefined();
    expect(nextjs!.content).toContain('Next.js');
    expect(nextjs!.content).toContain('App Router');
  });

  it('should include tanstack-query.md with TanStack Query content', () => {
    const files = generateSkills();
    const tanstack = files.find((f) => f.path === '.claude/skills/tanstack-query.md');
    expect(tanstack).toBeDefined();
    expect(tanstack!.content).toContain('TanStack Query');
    expect(tanstack!.content).toContain('useQuery');
  });

  it('should include testcontainers.md with Testcontainers content', () => {
    const files = generateSkills();
    const tc = files.find((f) => f.path === '.claude/skills/testcontainers.md');
    expect(tc).toBeDefined();
    expect(tc!.content).toContain('Testcontainers');
    expect(tc!.content).toContain('PostgreSQL');
  });

  it('should include vitest-testing.md with vitest content', () => {
    const files = generateSkills();
    const vitest = files.find((f) => f.path === '.claude/skills/vitest-testing.md');
    expect(vitest).toBeDefined();
    expect(vitest!.content).toContain('vitest');
    expect(vitest!.content).toContain('Vitest');
  });

  it('should include zustand-state.md with Zustand content', () => {
    const files = generateSkills();
    const zustand = files.find((f) => f.path === '.claude/skills/zustand-state.md');
    expect(zustand).toBeDefined();
    expect(zustand!.content).toContain('Zustand');
    expect(zustand!.content).toContain('client-only state');
  });

  it('should include all 9 expected filenames', () => {
    const files = generateSkills();
    const filenames = files.map((f) => f.path).sort();
    expect(filenames).toEqual([
      '.claude/skills/bff-patterns.md',
      '.claude/skills/drizzle-repository.md',
      '.claude/skills/msw-mocking.md',
      '.claude/skills/nestjs-architecture.md',
      '.claude/skills/nextjs-patterns.md',
      '.claude/skills/tanstack-query.md',
      '.claude/skills/testcontainers.md',
      '.claude/skills/vitest-testing.md',
      '.claude/skills/zustand-state.md',
    ]);
  });
});

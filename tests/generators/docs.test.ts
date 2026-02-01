import { describe, it, expect } from 'vitest';
import { generateDocs } from '../../src/generators/docs.js';

describe('generateDocs', () => {
  describe('full doc set (all 9)', () => {
    const allDocNames = [
      'bff-patterns', 'drizzle-repository', 'msw-mocking', 'nestjs-architecture',
      'nextjs-patterns', 'tanstack-query', 'testcontainers', 'vitest-testing', 'zustand-state',
    ];

    it('should return 9 doc files when all selected', () => {
      const files = generateDocs(allDocNames);
      expect(files).toHaveLength(9);
    });

    it('should place all files in .claude-docs/', () => {
      const files = generateDocs(allDocNames);
      for (const file of files) {
        expect(file.path).toMatch(/^\.claude-docs\//);
      }
    });

    it('should have all files end with .md extension', () => {
      const files = generateDocs(allDocNames);
      for (const file of files) {
        expect(file.path).toMatch(/\.md$/);
      }
    });

    it('should have non-empty content in all files', () => {
      const files = generateDocs(allDocNames);
      for (const file of files) {
        expect(file.content.length).toBeGreaterThan(100);
      }
    });

    it('should include all 9 expected filenames', () => {
      const files = generateDocs(allDocNames);
      const filenames = files.map((f) => f.path).sort();
      expect(filenames).toEqual([
        '.claude-docs/bff-patterns.md',
        '.claude-docs/drizzle-repository.md',
        '.claude-docs/msw-mocking.md',
        '.claude-docs/nestjs-architecture.md',
        '.claude-docs/nextjs-patterns.md',
        '.claude-docs/tanstack-query.md',
        '.claude-docs/testcontainers.md',
        '.claude-docs/vitest-testing.md',
        '.claude-docs/zustand-state.md',
      ]);
    });

    it('should include bff-patterns with Backend-for-Frontend content', () => {
      const files = generateDocs(['bff-patterns']);
      const bff = files.find((f) => f.path === '.claude-docs/bff-patterns.md');
      expect(bff).toBeDefined();
      expect(bff!.content).toContain('Backend-for-Frontend');
    });

    it('should include nextjs-patterns with App Router content', () => {
      const files = generateDocs(['nextjs-patterns']);
      const nextjs = files.find((f) => f.path === '.claude-docs/nextjs-patterns.md');
      expect(nextjs).toBeDefined();
      expect(nextjs!.content).toContain('App Router');
    });
  });

  describe('subset selection', () => {
    it('should return only selected docs', () => {
      const files = generateDocs(['msw-mocking', 'vitest-testing']);
      expect(files).toHaveLength(2);
      const names = files.map((f) => f.path).sort();
      expect(names).toEqual([
        '.claude-docs/msw-mocking.md',
        '.claude-docs/vitest-testing.md',
      ]);
    });

    it('should return frontend-relevant docs only', () => {
      const selectedDocs = ['bff-patterns', 'msw-mocking', 'tanstack-query', 'vitest-testing', 'zustand-state'];
      const files = generateDocs(selectedDocs);
      expect(files).toHaveLength(5);
      const names = files.map((f) => f.path);
      expect(names).not.toContain('.claude-docs/nextjs-patterns.md');
      expect(names).not.toContain('.claude-docs/nestjs-architecture.md');
      expect(names).not.toContain('.claude-docs/drizzle-repository.md');
      expect(names).not.toContain('.claude-docs/testcontainers.md');
    });
  });

  describe('empty selection', () => {
    it('should return empty array when no docs selected', () => {
      const files = generateDocs([]);
      expect(files).toHaveLength(0);
    });

    it('should return empty for unknown doc names', () => {
      const files = generateDocs(['unknown-doc']);
      expect(files).toHaveLength(0);
    });
  });
});

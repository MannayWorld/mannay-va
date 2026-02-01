import { describe, it, expect } from 'vitest';
import { generateSkills } from '../../src/generators/skills.js';

describe('generateSkills', () => {
  describe('nextjs preset (all 9 skills)', () => {
    it('should return 9 skill files for nextjs', () => {
      const files = generateSkills('nextjs');
      expect(files).toHaveLength(9);
    });

    it('should place all files in .claude/skills/', () => {
      const files = generateSkills('nextjs');
      for (const file of files) {
        expect(file.path).toMatch(/^\.claude\/skills\//);
      }
    });

    it('should have all files end with .md extension', () => {
      const files = generateSkills('nextjs');
      for (const file of files) {
        expect(file.path).toMatch(/\.md$/);
      }
    });

    it('should have non-empty content in all files', () => {
      const files = generateSkills('nextjs');
      for (const file of files) {
        expect(file.content.length).toBeGreaterThan(100);
      }
    });

    it('should include all 9 expected filenames', () => {
      const files = generateSkills('nextjs');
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

    it('should include bff-patterns with Backend-for-Frontend content', () => {
      const files = generateSkills('nextjs');
      const bff = files.find((f) => f.path === '.claude/skills/bff-patterns.md');
      expect(bff).toBeDefined();
      expect(bff!.content).toContain('Backend-for-Frontend');
    });

    it('should include nextjs-patterns with App Router content', () => {
      const files = generateSkills('nextjs');
      const nextjs = files.find((f) => f.path === '.claude/skills/nextjs-patterns.md');
      expect(nextjs).toBeDefined();
      expect(nextjs!.content).toContain('App Router');
    });
  });

  describe('react preset (5 skills)', () => {
    it('should return 5 skill files for react', () => {
      const files = generateSkills('react');
      expect(files).toHaveLength(5);
    });

    it('should include frontend-relevant skills only', () => {
      const files = generateSkills('react');
      const names = files.map((f) => f.path).sort();
      expect(names).toEqual([
        '.claude/skills/bff-patterns.md',
        '.claude/skills/msw-mocking.md',
        '.claude/skills/tanstack-query.md',
        '.claude/skills/vitest-testing.md',
        '.claude/skills/zustand-state.md',
      ]);
    });

    it('should NOT include nextjs-patterns or nestjs for react', () => {
      const files = generateSkills('react');
      const names = files.map((f) => f.path);
      expect(names).not.toContain('.claude/skills/nextjs-patterns.md');
      expect(names).not.toContain('.claude/skills/nestjs-architecture.md');
      expect(names).not.toContain('.claude/skills/drizzle-repository.md');
      expect(names).not.toContain('.claude/skills/testcontainers.md');
    });
  });

  describe('react-native preset (3 skills)', () => {
    it('should return 3 skill files for react-native', () => {
      const files = generateSkills('react-native');
      expect(files).toHaveLength(3);
    });

    it('should include only msw, vitest, zustand', () => {
      const files = generateSkills('react-native');
      const names = files.map((f) => f.path).sort();
      expect(names).toEqual([
        '.claude/skills/msw-mocking.md',
        '.claude/skills/vitest-testing.md',
        '.claude/skills/zustand-state.md',
      ]);
    });
  });

  describe('non-JS presets (no skills yet)', () => {
    it('should return empty array for python', () => {
      const files = generateSkills('python');
      expect(files).toHaveLength(0);
    });

    it('should return empty array for rust', () => {
      const files = generateSkills('rust');
      expect(files).toHaveLength(0);
    });

    it('should return empty array for csharp', () => {
      const files = generateSkills('csharp');
      expect(files).toHaveLength(0);
    });
  });

  describe('defaults', () => {
    it('should default to nextjs when no preset specified', () => {
      const files = generateSkills();
      expect(files).toHaveLength(9);
    });

    it('should return empty for unknown preset', () => {
      const files = generateSkills('unknown-framework');
      expect(files).toHaveLength(0);
    });
  });
});

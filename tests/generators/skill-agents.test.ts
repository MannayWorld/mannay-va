import { describe, it, expect } from 'vitest';
import { generateSkillAgents } from '../../src/generators/skill-agents.js';

describe('generateSkillAgents', () => {
  const files = generateSkillAgents();

  it('should return exactly 4 agent files', () => {
    expect(files).toHaveLength(4);
  });

  it('should have all paths under .claude/agents/', () => {
    for (const file of files) {
      expect(file.path).toMatch(/^\.claude\/agents\/.+\.md$/);
    }
  });

  it('should generate all 4 expected agent files', () => {
    const filenames = files.map((f) => f.path.replace('.claude/agents/', ''));
    expect(filenames).toContain('frontend-developer.md');
    expect(filenames).toContain('backend-architect.md');
    expect(filenames).toContain('file-documenter.md');
    expect(filenames).toContain('test-writer.md');
  });

  describe('frontend-developer.md', () => {
    const agent = files.find((f) => f.path.endsWith('frontend-developer.md'))!;

    it('should contain Frontend Developer heading', () => {
      expect(agent.content).toContain('# Frontend Developer Agent');
    });

    it('should cover React and Tailwind', () => {
      expect(agent.content).toContain('React');
      expect(agent.content).toContain('Tailwind');
    });

    it('should include accessibility requirements', () => {
      expect(agent.content).toContain('WCAG');
      expect(agent.content).toContain('ARIA');
      expect(agent.content).toContain('keyboard');
    });

    it('should include anti-patterns', () => {
      expect(agent.content).toContain('NEVER');
    });

    it('should cover state management patterns', () => {
      expect(agent.content).toContain('useState');
      expect(agent.content).toContain('Zustand');
      expect(agent.content).toContain('TanStack Query');
    });
  });

  describe('backend-architect.md', () => {
    const agent = files.find((f) => f.path.endsWith('backend-architect.md'))!;

    it('should contain Backend Architect heading', () => {
      expect(agent.content).toContain('# Backend Architect Agent');
    });

    it('should cover API design', () => {
      expect(agent.content).toContain('RESTful');
      expect(agent.content).toContain('HTTP methods');
      expect(agent.content).toContain('status codes');
    });

    it('should cover database architecture', () => {
      expect(agent.content).toContain('normalized');
      expect(agent.content).toContain('indexes');
      expect(agent.content).toContain('migrations');
    });

    it('should cover security', () => {
      expect(agent.content).toContain('parameterized queries');
      expect(agent.content).toContain('JWT');
      expect(agent.content).toContain('bcrypt');
    });

    it('should include TDD approach', () => {
      expect(agent.content).toContain('TDD');
      expect(agent.content).toContain('Testcontainers');
    });

    it('should include anti-patterns', () => {
      expect(agent.content).toContain('NEVER');
    });
  });

  describe('file-documenter.md', () => {
    const agent = files.find((f) => f.path.endsWith('file-documenter.md'))!;

    it('should contain File Documenter heading', () => {
      expect(agent.content).toContain('# File Documenter Agent');
    });

    it('should produce JSON output format', () => {
      expect(agent.content).toContain('"file"');
      expect(agent.content).toContain('"intent"');
      expect(agent.content).toContain('"exports"');
      expect(agent.content).toContain('"gotchas"');
      expect(agent.content).toContain('"subtle_bugs"');
      expect(agent.content).toContain('"performance"');
    });

    it('should include documentation guidelines', () => {
      expect(agent.content).toContain('Be specific');
      expect(agent.content).toContain('Be actionable');
    });
  });

  describe('test-writer.md', () => {
    const agent = files.find((f) => f.path.endsWith('test-writer.md'))!;

    it('should contain Test Writer heading', () => {
      expect(agent.content).toContain('# Test Writer Agent');
    });

    it('should cover test case planning', () => {
      expect(agent.content).toContain('Happy path');
      expect(agent.content).toContain('Edge cases');
      expect(agent.content).toContain('Error cases');
    });

    it('should follow behavior-driven testing', () => {
      expect(agent.content).toContain('Test behavior, not implementation');
    });

    it('should include quality verification checklist', () => {
      expect(agent.content).toContain('All public exports have at least one test');
    });

    it('should include anti-patterns', () => {
      expect(agent.content).toContain('NEVER');
    });
  });
});

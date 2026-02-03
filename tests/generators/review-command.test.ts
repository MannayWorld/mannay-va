import { describe, it, expect } from 'vitest';
import { generateReviewCommand } from '../../src/generators/review-command.js';

describe('generateReviewCommand', () => {
  const files = generateReviewCommand();

  it('should return 4 files', () => {
    expect(files).toHaveLength(4);
  });

  it('should generate review.md command', () => {
    const review = files.find((f) => f.path === '.claude/commands/review.md');
    expect(review).toBeDefined();
  });

  it('should generate architect-reviewer.md agent', () => {
    const agent = files.find((f) => f.path === '.claude/agents/architect-reviewer.md');
    expect(agent).toBeDefined();
  });

  it('should generate code-reviewer.md agent', () => {
    const agent = files.find((f) => f.path === '.claude/agents/code-reviewer.md');
    expect(agent).toBeDefined();
  });

  it('should generate reviews/.gitkeep', () => {
    const gitkeep = files.find((f) => f.path === '.claude/reviews/.gitkeep');
    expect(gitkeep).toBeDefined();
  });

  describe('review.md', () => {
    const review = files.find((f) => f.path === '.claude/commands/review.md')!;

    it('should contain P0-P2 heading', () => {
      expect(review.content).toContain('# /review — P0-P2 Code Review System');
    });

    it('should contain scope table with branch, staged, uncommitted', () => {
      expect(review.content).toContain('`branch`');
      expect(review.content).toContain('`staged`');
      expect(review.content).toContain('`uncommitted`');
      expect(review.content).toContain('git diff main...HEAD');
      expect(review.content).toContain('git diff --cached');
    });

    it('should contain review mode and fix mode', () => {
      expect(review.content).toContain('### Mode 1: Review');
      expect(review.content).toContain('### Mode 2: Fix');
    });

    it('should reference both review agents', () => {
      expect(review.content).toContain('.claude/agents/architect-reviewer.md');
      expect(review.content).toContain('.claude/agents/code-reviewer.md');
    });

    it('should contain fix-plan.json output path', () => {
      expect(review.content).toContain('.claude/reviews/fix-plan.json');
    });

    it('should contain finding format with P0-P2 priorities', () => {
      expect(review.content).toContain('### [P{0|1|2}] {title}');
      expect(review.content).toContain('**Files:**');
      expect(review.content).toContain('**Problem:**');
      expect(review.content).toContain('**Fix:**');
      expect(review.content).toContain('**Done when:**');
    });

    it('should contain priority definitions table', () => {
      expect(review.content).toContain('**P0**');
      expect(review.content).toContain('**P1**');
      expect(review.content).toContain('**P2**');
      expect(review.content).toContain('Must fix');
      expect(review.content).toContain('Should fix');
      expect(review.content).toContain('Nice to fix');
    });

    it('should contain REVIEW SUMMARY box', () => {
      expect(review.content).toContain('REVIEW SUMMARY');
    });

    it('should contain $ARGUMENTS placeholder', () => {
      expect(review.content).toContain('$ARGUMENTS');
    });

    it('should contain auto-detect review focus rules', () => {
      expect(review.content).toContain('Auto-Detect Review Focus');
      expect(review.content).toContain('Detection Rule');
    });

    it('should contain wave-based fix implementation', () => {
      expect(review.content).toContain('wave');
      expect(review.content).toContain('Implement Fixes in Waves');
    });

    it('should contain focus_areas in fix plan JSON', () => {
      expect(review.content).toContain('focus_areas');
    });
  });

  describe('architect-reviewer.md', () => {
    const agent = files.find((f) => f.path === '.claude/agents/architect-reviewer.md')!;

    it('should contain Senior Architect Reviewer heading', () => {
      expect(agent.content).toContain('# Architect Reviewer Agent');
      expect(agent.content).toContain('Senior Architect Reviewer');
    });

    it('should review structural concerns', () => {
      expect(agent.content).toContain('Separation of Concerns');
      expect(agent.content).toContain('Dependency Direction');
      expect(agent.content).toContain('API Contracts');
      expect(agent.content).toContain('Module Boundaries');
    });

    it('should include new scalability and data integrity categories', () => {
      expect(agent.content).toContain('Scalability and Resilience');
      expect(agent.content).toContain('Data Integrity');
    });

    it('should include review methodology', () => {
      expect(agent.content).toContain('Review Methodology');
      expect(agent.content).toContain('Read the full diff');
      expect(agent.content).toContain('blast radius');
    });

    it('should use P0-P2 finding format', () => {
      expect(agent.content).toContain('### [P{0|1|2}] {title}');
      expect(agent.content).toContain('**Files:**');
      expect(agent.content).toContain('**Problem:**');
      expect(agent.content).toContain('**Fix:**');
      expect(agent.content).toContain('**Done when:**');
    });
  });

  describe('code-reviewer.md', () => {
    const agent = files.find((f) => f.path === '.claude/agents/code-reviewer.md')!;

    it('should contain Senior Code Reviewer heading', () => {
      expect(agent.content).toContain('# Code Reviewer Agent');
      expect(agent.content).toContain('Senior Code Reviewer');
    });

    it('should review implementation concerns', () => {
      expect(agent.content).toContain('Bugs and Correctness');
      expect(agent.content).toContain('Type Safety');
      expect(agent.content).toContain('Error Handling');
      expect(agent.content).toContain('Test Coverage');
      expect(agent.content).toContain('Performance');
      expect(agent.content).toContain('Security');
    });

    it('should include review methodology', () => {
      expect(agent.content).toContain('Review Methodology');
      expect(agent.content).toContain('Trace the execution path');
      expect(agent.content).toContain('Think adversarially');
    });

    it('should include enhanced security checks', () => {
      expect(agent.content).toContain('CSRF');
      expect(agent.content).toContain('Path traversal');
      expect(agent.content).toContain('Insecure deserialization');
    });

    it('should use P0-P2 finding format', () => {
      expect(agent.content).toContain('### [P{0|1|2}] {title}');
      expect(agent.content).toContain('**Files:**');
      expect(agent.content).toContain('**Problem:**');
      expect(agent.content).toContain('**Fix:**');
      expect(agent.content).toContain('**Done when:**');
    });
  });
});

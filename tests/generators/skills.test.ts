import { describe, it, expect } from 'vitest';
import { generateSkills } from '../../src/generators/skills.js';

const EXPECTED_SKILL_FILES = [
  'spec.md',
  'task.md',
  'test.md',
  'doc.md',
  'summary.md',
  'autopilot.md',
  'browser.md',
];

describe('generateSkills', () => {
  const files = generateSkills();

  it('should return exactly 7 skill files', () => {
    expect(files).toHaveLength(7);
  });

  it('should have all paths under .claude/commands/', () => {
    for (const file of files) {
      expect(file.path).toMatch(/^\.claude\/commands\/.+\.md$/);
    }
  });

  it('should generate all 7 expected skill files', () => {
    const filenames = files.map((f) => f.path.replace('.claude/commands/', ''));
    for (const expected of EXPECTED_SKILL_FILES) {
      expect(filenames).toContain(expected);
    }
  });

  describe('spec.md', () => {
    const spec = files.find((f) => f.path.endsWith('spec.md'))!;

    it('should contain Product Spec heading', () => {
      expect(spec.content).toContain('# /spec — Product Spec via Collaborative Interview');
    });

    it('should reference AskUserQuestion tool', () => {
      expect(spec.content).toContain('AskUserQuestion');
    });

    it('should reference WebSearch and WebFetch tools', () => {
      expect(spec.content).toContain('WebSearch');
      expect(spec.content).toContain('WebFetch');
    });

    it('should reference architect reviewer agent', () => {
      expect(spec.content).toContain('.claude/agents/architect-reviewer.md');
    });

    it('should output to .claude/specs/', () => {
      expect(spec.content).toContain('.claude/specs/SPEC-');
    });

    it('should suggest running /task next', () => {
      expect(spec.content).toContain('/task');
    });
  });

  describe('task.md', () => {
    const task = files.find((f) => f.path.endsWith('task.md'))!;

    it('should contain Break Spec heading', () => {
      expect(task.content).toContain('# /task — Break Spec into Sessions and Tasks');
    });

    it('should reference tasks.json output', () => {
      expect(task.content).toContain('.claude/tasks/tasks.json');
    });

    it('should include spec_id and spec_path in schema', () => {
      expect(task.content).toContain('spec_id');
      expect(task.content).toContain('spec_path');
    });

    it('should have three modes: Plan, Show, Status', () => {
      expect(task.content).toContain('Mode 1: Plan');
      expect(task.content).toContain('Mode 2: Show');
      expect(task.content).toContain('Mode 3: Status');
    });

    it('should contain TASK BOARD display', () => {
      expect(task.content).toContain('TASK BOARD');
    });
  });

  describe('test.md', () => {
    const test = files.find((f) => f.path.endsWith('test.md'))!;

    it('should contain Auto-Detect heading', () => {
      expect(test.content).toContain('# /test — Auto-Detect and Run Test Pipeline');
    });

    it('should detect multiple test frameworks', () => {
      expect(test.content).toContain('Vitest');
      expect(test.content).toContain('Jest');
      expect(test.content).toContain('Playwright');
      expect(test.content).toContain('pytest');
    });

    it('should reference test-writer agent for write mode', () => {
      expect(test.content).toContain('.claude/agents/test-writer.md');
    });

    it('should contain TEST RESULTS display', () => {
      expect(test.content).toContain('TEST RESULTS');
    });
  });

  describe('doc.md', () => {
    const doc = files.find((f) => f.path.endsWith('doc.md'))!;

    it('should contain Per-File JSON Documentation heading', () => {
      expect(doc.content).toContain('# /doc — Per-File JSON Documentation');
    });

    it('should reference file-documenter agent', () => {
      expect(doc.content).toContain('.claude/agents/file-documenter.md');
    });

    it('should output to .claude/docs/files/', () => {
      expect(doc.content).toContain('.claude/docs/files/');
    });

    it('should include gotchas and subtle_bugs in schema', () => {
      expect(doc.content).toContain('gotchas');
      expect(doc.content).toContain('subtle_bugs');
    });
  });

  describe('summary.md', () => {
    const summary = files.find((f) => f.path.endsWith('summary.md'))!;

    it('should contain HTML Narrative heading', () => {
      expect(summary.content).toContain('# /summary — Synthesize Documentation into HTML Narrative');
    });

    it('should read from .claude/docs/files/', () => {
      expect(summary.content).toContain('.claude/docs/files/');
    });

    it('should output to .claude/summaries/', () => {
      expect(summary.content).toContain('.claude/summaries/');
    });

    it('should generate HTML output', () => {
      expect(summary.content).toContain('<!DOCTYPE html>');
    });
  });

  describe('autopilot.md', () => {
    const autopilot = files.find((f) => f.path.endsWith('autopilot.md'))!;

    it('should contain Full Autonomous Mode heading', () => {
      expect(autopilot.content).toContain('# /autopilot — Full Autonomous Mode');
    });

    it('should reference all pipeline stages', () => {
      expect(autopilot.content).toContain('/spec');
      expect(autopilot.content).toContain('/task');
      expect(autopilot.content).toContain('/next');
      expect(autopilot.content).toContain('/review');
      expect(autopilot.content).toContain('/doc all');
      expect(autopilot.content).toContain('/summary');
    });

    it('should contain progress display', () => {
      expect(autopilot.content).toContain('AUTOPILOT — Progress');
    });

    it('should handle failures gracefully', () => {
      expect(autopilot.content).toContain('Failure Handling');
    });
  });

  describe('browser.md', () => {
    const browser = files.find((f) => f.path.endsWith('browser.md'))!;

    it('should contain Playwright heading', () => {
      expect(browser.content).toContain('# /browser — Playwright Browser Automation');
    });

    it('should have four modes: test, screenshot, crawl, interact', () => {
      expect(browser.content).toContain('Mode 1: Test');
      expect(browser.content).toContain('Mode 2: Screenshot');
      expect(browser.content).toContain('Mode 3: Crawl');
      expect(browser.content).toContain('Mode 4: Interact');
    });

    it('should check for Playwright installation', () => {
      expect(browser.content).toContain('playwright --version');
    });
  });
});

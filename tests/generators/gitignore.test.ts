import { describe, it, expect } from 'vitest';
import { generateGitignoreEntries, updateGitignore } from '../../src/generators/gitignore.js';

describe('generateGitignoreEntries', () => {
  it('should return an array of entries', () => {
    const entries = generateGitignoreEntries();
    expect(entries).toBeInstanceOf(Array);
    expect(entries.length).toBeGreaterThan(0);
  });

  it('should include CLAUDE.local.md', () => {
    const entries = generateGitignoreEntries();
    expect(entries).toContain('CLAUDE.local.md');
  });

  it('should include .claude/settings.local.json', () => {
    const entries = generateGitignoreEntries();
    expect(entries).toContain('.claude/settings.local.json');
  });
});

describe('updateGitignore', () => {
  it('should add entries to empty content', () => {
    const result = updateGitignore('');
    expect(result).toContain('CLAUDE.local.md');
    expect(result).toContain('.claude/settings.local.json');
    expect(result).toContain('.claude/temp/');
    expect(result).toContain('logs/');
  });

  it('should preserve existing content', () => {
    const existing = 'node_modules/\ndist/\n';
    const result = updateGitignore(existing);
    expect(result).toContain('node_modules/');
    expect(result).toContain('dist/');
    expect(result).toContain('CLAUDE.local.md');
  });

  it('should not duplicate entries if already present', () => {
    const existing = '# Claude Code local files\nCLAUDE.local.md\n.claude/settings.local.json\n.claude/temp/\n.claude/plans/\n.claude/summaries/*.html\n.claude/autopilot/\nlogs/\n';
    const result = updateGitignore(existing);
    const occurrences = result.split('CLAUDE.local.md').length - 1;
    expect(occurrences).toBe(1);
  });

  it('should include header comment', () => {
    const result = updateGitignore('');
    expect(result).toContain('# Claude Code local files');
  });
});

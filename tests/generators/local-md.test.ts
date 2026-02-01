import { describe, it, expect } from 'vitest';
import { generateLocalMd } from '../../src/generators/local-md.js';

describe('generateLocalMd', () => {
  it('should output to CLAUDE.local.md', () => {
    const file = generateLocalMd();
    expect(file.path).toBe('CLAUDE.local.md');
  });

  it('should mention gitignored in content', () => {
    const file = generateLocalMd();
    expect(file.content).toContain('gitignored');
  });

  it('should include personal preferences section', () => {
    const file = generateLocalMd();
    expect(file.content).toContain('## Personal Preferences');
  });

  it('should include local overrides section', () => {
    const file = generateLocalMd();
    expect(file.content).toContain('## Local Overrides');
  });
});

import { describe, it, expect } from 'vitest';
import { generateMetaCommands } from '../../src/generators/meta-commands.js';

describe('generateMetaCommands', () => {
  const files = generateMetaCommands();

  it('should return exactly 2 files', () => {
    expect(files).toHaveLength(2);
  });

  it('should have all paths under .claude/commands/', () => {
    for (const file of files) {
      expect(file.path).toMatch(/^\.claude\/commands\/.+\.md$/);
    }
  });

  it('should generate add-skill.md and compress-docs.md', () => {
    const filenames = files.map((f) => f.path.replace('.claude/commands/', ''));
    expect(filenames).toContain('add-skill.md');
    expect(filenames).toContain('compress-docs.md');
  });

  describe('add-skill.md', () => {
    const addSkill = files.find((f) => f.path.endsWith('add-skill.md'))!;

    it('should contain Add New Skills heading', () => {
      expect(addSkill.content).toContain('# /add-skill — Add New Skills Dynamically');
    });

    it('should support knowledge skills via --docs flag', () => {
      expect(addSkill.content).toContain('--docs');
      expect(addSkill.content).toContain('Knowledge Skill');
    });

    it('should support workflow skills', () => {
      expect(addSkill.content).toContain('--workflow');
      expect(addSkill.content).toContain('Workflow Skill');
    });

    it('should use WebFetch for URL-based docs', () => {
      expect(addSkill.content).toContain('WebFetch');
    });

    it('should write knowledge skills to .claude-docs/', () => {
      expect(addSkill.content).toContain('.claude-docs/');
    });

    it('should write workflow skills to .claude/commands/', () => {
      expect(addSkill.content).toContain('.claude/commands/{name}.md');
    });

    it('should update CLAUDE.md index for knowledge skills', () => {
      expect(addSkill.content).toContain('CLAUDE.md');
    });

    it('should use AskUserQuestion for workflow skill setup', () => {
      expect(addSkill.content).toContain('AskUserQuestion');
    });

    it('should contain $ARGUMENTS placeholder', () => {
      expect(addSkill.content).toContain('$ARGUMENTS');
    });
  });

  describe('compress-docs.md', () => {
    const compressDocs = files.find((f) => f.path.endsWith('compress-docs.md'))!;

    it('should contain Compress Documentation heading', () => {
      expect(compressDocs.content).toContain('# /compress-docs — Compress Documentation for Agent Consumption');
    });

    it('should target ~8KB output size', () => {
      expect(compressDocs.content).toContain('8KB');
    });

    it('should use pipe-delimited format', () => {
      expect(compressDocs.content).toContain('pipe-delimited');
    });

    it('should support URL and folder sources', () => {
      expect(compressDocs.content).toContain('WebFetch');
      expect(compressDocs.content).toContain('Local Folder');
    });

    it('should output to .claude-docs/', () => {
      expect(compressDocs.content).toContain('.claude-docs/');
    });

    it('should update CLAUDE.md index', () => {
      expect(compressDocs.content).toContain('CLAUDE.md');
    });

    it('should contain $ARGUMENTS placeholder', () => {
      expect(compressDocs.content).toContain('$ARGUMENTS');
    });

    it('should extract API signatures and patterns', () => {
      expect(compressDocs.content).toContain('API Signatures');
      expect(compressDocs.content).toContain('Common Patterns');
    });
  });
});

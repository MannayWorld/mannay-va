import { describe, it, expect } from 'vitest';
import { generateScripts } from '../../src/generators/scripts.js';
import type { ScaffoldOptions } from '../../src/presets/types.js';

function mockOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'test', projectName: 'Test App', targetDir: '/tmp/test',
    includeCompound: true, includeLaunchd: false, includeHooks: true,
    includeScripts: true, dryRun: false, force: false,
    ...overrides,
  };
}

describe('generateScripts', () => {
  it('should generate 3 script files', () => {
    const result = generateScripts(mockOptions());
    expect(result).toHaveLength(3);
  });

  it('should mark all scripts as executable', () => {
    const result = generateScripts(mockOptions());
    for (const file of result) {
      expect(file.executable).toBe(true);
    }
  });

  it('should have shebang in all scripts', () => {
    const result = generateScripts(mockOptions());
    for (const file of result) {
      expect(file.content).toMatch(/^#!/);
    }
  });

  it('should reference PROJECT_DIR or target directory', () => {
    const result = generateScripts(mockOptions({ targetDir: '/home/user/myproject' }));
    for (const file of result) {
      expect(file.content).toMatch(/PROJECT_DIR|\/home\/user\/myproject/);
    }
  });

  describe('daily-review.sh', () => {
    function getDaily() {
      const result = generateScripts(mockOptions());
      return result.find(f => f.path.includes('daily-review.sh'))!;
    }

    it('should create daily-review.sh at correct path', () => {
      expect(getDaily().path).toBe('scripts/compound/daily-review.sh');
    });

    it('should checkout main and pull', () => {
      const content = getDaily().content;
      expect(content).toContain('git checkout main');
      expect(content).toContain('git pull origin main');
    });

    it('should invoke claude -p with compound-engineering skill', () => {
      const content = getDaily().content;
      expect(content).toContain('claude -p');
      expect(content).toContain('compound-engineering');
    });

    it('should use --dangerously-skip-permissions', () => {
      expect(getDaily().content).toContain('--dangerously-skip-permissions');
    });
  });

  describe('auto-compound.sh', () => {
    function getAuto() {
      const result = generateScripts(mockOptions());
      return result.find(f => f.path.includes('auto-compound.sh'))!;
    }

    it('should create auto-compound.sh at correct path', () => {
      expect(getAuto().path).toBe('scripts/compound/auto-compound.sh');
    });

    it('should have infinite loop prevention checking auto-compound', () => {
      const content = getAuto().content;
      expect(content).toContain('auto-compound');
      expect(content).toMatch(/grep.*auto-compound/);
      expect(content).toContain('exit 0');
    });

    it('should source .env.local', () => {
      expect(getAuto().content).toContain('.env.local');
    });

    it('should fetch and reset to origin/main', () => {
      const content = getAuto().content;
      expect(content).toContain('git fetch origin main');
      expect(content).toContain('git reset --hard origin/main');
    });

    it('should find latest prioritized report', () => {
      const content = getAuto().content;
      expect(content).toMatch(/ls -t.*reports\/.*\.md/);
    });

    it('should create a draft PR with gh pr create', () => {
      const content = getAuto().content;
      expect(content).toContain('gh pr create --draft');
    });

    it('should run the execution loop', () => {
      expect(getAuto().content).toContain('loop.sh');
    });
  });

  describe('post-commit.sh', () => {
    function getPostCommit() {
      const result = generateScripts(mockOptions());
      return result.find(f => f.path.includes('post-commit.sh'))!;
    }

    it('should create post-commit.sh at correct path', () => {
      expect(getPostCommit().path).toBe('scripts/hooks/post-commit.sh');
    });

    it('should use git diff-tree to get changed files', () => {
      expect(getPostCommit().content).toContain('git diff-tree --no-commit-id --name-only -r HEAD');
    });

    it('should have infinite loop prevention for auto-doc, auto-compound, skip-hooks', () => {
      const content = getPostCommit().content;
      expect(content).toMatch(/auto-doc.*auto-compound.*skip-hooks/);
    });

    it('should skip if only doc files changed', () => {
      const content = getPostCommit().content;
      expect(content).toMatch(/\.claude\/|docs\/|README|CHANGELOG/);
    });

    it('should run claude -p in background', () => {
      const content = getPostCommit().content;
      expect(content).toContain('claude -p');
      expect(content).toMatch(/\) &/);
    });

    it('should log to .claude/logs/doc-updates.log', () => {
      expect(getPostCommit().content).toContain('.claude/logs/doc-updates.log');
    });

    it('should commit with docs: auto-update message', () => {
      expect(getPostCommit().content).toContain('docs: auto-update from commit');
    });

    it('should use --dangerously-skip-permissions', () => {
      expect(getPostCommit().content).toContain('--dangerously-skip-permissions');
    });
  });
});

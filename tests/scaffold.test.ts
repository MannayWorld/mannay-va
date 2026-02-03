import { describe, it, expect } from 'vitest';
import { scaffold } from '../src/scaffold.js';
import type { ScaffoldOptions } from '../src/presets/types.js';

function defaultOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'nextjs',
    projectName: 'test-project',
    targetDir: '/tmp/test-project',
    includeCompound: false,
    includeLaunchd: false,
    includeHooks: true,
    includeScripts: false,
    dryRun: false,
    force: false,
    stateManagement: 'zustand',
    backend: 'nestjs',
    orm: 'drizzle',
    ...overrides,
  };
}

describe('scaffold', () => {
  it('should return a ScaffoldResult with files and directories', () => {
    const result = scaffold(defaultOptions());
    expect(result).toHaveProperty('files');
    expect(result).toHaveProperty('directories');
    expect(result).toHaveProperty('warnings');
    expect(Array.isArray(result.files)).toBe(true);
    expect(Array.isArray(result.directories)).toBe(true);
    expect(Array.isArray(result.warnings)).toBe(true);
  });

  it('should always include CLAUDE.md', () => {
    const result = scaffold(defaultOptions());
    const claudeMd = result.files.find((f) => f.path === 'CLAUDE.md');
    expect(claudeMd).toBeDefined();
    expect(claudeMd!.content).toBeTruthy();
  });

  it('should always include memory files', () => {
    const result = scaffold(defaultOptions());
    const memoryFiles = result.files.filter((f) => f.path.includes('.claude/memory'));
    expect(memoryFiles.length).toBeGreaterThan(0);
  });

  it('should always include rules when preset has them', () => {
    const result = scaffold(defaultOptions({ preset: 'nextjs' }));
    const ruleFiles = result.files.filter((f) => f.path.includes('.claude/rules'));
    expect(ruleFiles.length).toBeGreaterThan(0);
  });

  it('should always include commands', () => {
    const result = scaffold(defaultOptions());
    const commandFiles = result.files.filter((f) => f.path.includes('.claude/commands'));
    expect(commandFiles.length).toBeGreaterThan(0);
  });

  it('should generate hooks when includeHooks is true', () => {
    const result = scaffold(defaultOptions({ includeHooks: true }));
    const hookFiles = result.files.filter((f) => f.path.includes('.claude/settings'));
    expect(hookFiles.length).toBeGreaterThan(0);
  });

  it('should skip hooks when includeHooks is false', () => {
    const result = scaffold(defaultOptions({ includeHooks: false }));
    const hooksResult = scaffold(defaultOptions({ includeHooks: true }));
    const withHooks = hooksResult.files.filter((f) => f.path.includes('.claude/settings'));
    const withoutHooks = result.files.filter((f) => f.path.includes('.claude/settings'));
    expect(withHooks.length).toBeGreaterThan(withoutHooks.length);
  });

  it('should generate script files when includeScripts is true', () => {
    const result = scaffold(defaultOptions({ includeScripts: true }));
    const scriptFiles = result.files.filter((f) => f.path.includes('scripts/'));
    expect(scriptFiles.length).toBeGreaterThan(0);
  });

  it('should skip script files when includeScripts is false', () => {
    const result = scaffold(defaultOptions({ includeScripts: false, includeCompound: false }));
    const scriptFiles = result.files.filter((f) => f.path.includes('scripts/'));
    expect(scriptFiles.length).toBe(0);
  });

  it('should generate plist files when includeLaunchd is true', () => {
    const result = scaffold(defaultOptions({ includeLaunchd: true }));
    const plistFiles = result.files.filter((f) => f.path.endsWith('.plist'));
    expect(plistFiles.length).toBeGreaterThan(0);
  });

  it('should skip plist files when includeLaunchd is false', () => {
    const result = scaffold(defaultOptions({ includeLaunchd: false, includeCompound: false }));
    const plistFiles = result.files.filter((f) => f.path.endsWith('.plist'));
    expect(plistFiles.length).toBe(0);
  });

  it('should generate both scripts and launchd when includeCompound is true', () => {
    const result = scaffold(defaultOptions({ includeCompound: true }));
    const scriptFiles = result.files.filter((f) => f.path.includes('scripts/'));
    const plistFiles = result.files.filter((f) => f.path.endsWith('.plist'));
    expect(scriptFiles.length).toBeGreaterThan(0);
    expect(plistFiles.length).toBeGreaterThan(0);
  });

  it('should always include a .gitignore file', () => {
    const result = scaffold(defaultOptions());
    const gitignore = result.files.find((f) => f.path === '.gitignore');
    expect(gitignore).toBeDefined();
    expect(gitignore!.content).toContain('CLAUDE.local.md');
  });

  it('should have no duplicate directories', () => {
    const result = scaffold(defaultOptions({ includeHooks: true, includeScripts: true }));
    const unique = [...new Set(result.directories)];
    expect(result.directories).toEqual(unique);
  });

  it('should warn about launchd on non-macOS platforms', () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, 'platform', { value: 'linux' });
    try {
      const result = scaffold(defaultOptions({ includeLaunchd: true }));
      expect(result.warnings.some((w) => w.toLowerCase().includes('macos'))).toBe(true);
    } finally {
      Object.defineProperty(process, 'platform', { value: originalPlatform });
    }
  });

  it('should not warn about launchd on macOS', () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, 'platform', { value: 'darwin' });
    try {
      const result = scaffold(defaultOptions({ includeLaunchd: true }));
      expect(result.warnings.some((w) => w.toLowerCase().includes('macos'))).toBe(false);
    } finally {
      Object.defineProperty(process, 'platform', { value: originalPlatform });
    }
  });

  it('should always include agent files (phase agents + reviewers + skill agents)', () => {
    const result = scaffold(defaultOptions());
    const agentFiles = result.files.filter((f) => f.path.startsWith('.claude/agents/'));
    // 7 phase agents + 2 reviewers + 4 skill agents = 13
    expect(agentFiles).toHaveLength(13);
  });

  it('should always include phase-context.json', () => {
    const result = scaffold(defaultOptions());
    const phaseContext = result.files.find((f) => f.path === '.phase-context.json');
    expect(phaseContext).toBeDefined();
  });

  it('should always include CLAUDE.local.md', () => {
    const result = scaffold(defaultOptions());
    const localMd = result.files.find((f) => f.path === 'CLAUDE.local.md');
    expect(localMd).toBeDefined();
  });

  it('should always include temp, logs, and reports directories', () => {
    const result = scaffold(defaultOptions());
    expect(result.directories).toContain('.claude/temp');
    expect(result.directories).toContain('.claude/logs');
    expect(result.directories).toContain('reports');
  });

  it('should throw for unknown preset', () => {
    expect(() => scaffold(defaultOptions({ preset: 'unknown-framework' }))).toThrow();
  });

  it('should extract directories from file paths', () => {
    const result = scaffold(defaultOptions());
    for (const file of result.files) {
      const dir = file.path.split('/').slice(0, -1).join('/');
      if (dir) {
        expect(result.directories).toContain(dir);
      }
    }
  });

  it('should generate docs in .claude-docs/ instead of .claude/skills/', () => {
    const result = scaffold(defaultOptions());
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    expect(docFiles.length).toBeGreaterThan(0);
    const skillFiles = result.files.filter((f) => f.path.startsWith('.claude/skills/'));
    expect(skillFiles.length).toBe(0);
  });

  it('should include docs based on sub-choices', () => {
    const result = scaffold(defaultOptions({
      preset: 'nextjs',
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    }));
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    const docNames = docFiles.map((f) => f.path.replace('.claude-docs/', '').replace('.md', ''));
    expect(docNames).toContain('nextjs-patterns');
    expect(docNames).toContain('zustand-state');
    expect(docNames).toContain('nestjs-architecture');
    expect(docNames).toContain('drizzle-repository');
    expect(docNames).toContain('msw-mocking');
    expect(docNames).toContain('vitest-testing');
    expect(docNames).toContain('tanstack-query');
  });

  it('should generate minimal docs when all sub-choices are none', () => {
    const result = scaffold(defaultOptions({
      preset: 'react',
      stateManagement: 'none',
      backend: 'none',
      orm: 'none',
    }));
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    const docNames = docFiles.map((f) => f.path.replace('.claude-docs/', '').replace('.md', ''));
    expect(docNames).toContain('bff-patterns');
    expect(docNames).toContain('msw-mocking');
    expect(docNames).toContain('vitest-testing');
    expect(docNames).toContain('tanstack-query');
    expect(docNames).not.toContain('nextjs-patterns');
    expect(docNames).not.toContain('nestjs-architecture');
    expect(docNames).not.toContain('drizzle-repository');
  });

  it('should include docs index in CLAUDE.md', () => {
    const result = scaffold(defaultOptions());
    const claudeMd = result.files.find((f) => f.path === 'CLAUDE.md');
    expect(claudeMd!.content).toContain('|root: ./.claude-docs');
  });

  it('should include skills section in CLAUDE.md', () => {
    const result = scaffold(defaultOptions());
    const claudeMd = result.files.find((f) => f.path === 'CLAUDE.md');
    expect(claudeMd!.content).toContain('## Skills (Framework-Agnostic Workflows)');
    expect(claudeMd!.content).toContain('/spec');
    expect(claudeMd!.content).toContain('/task');
    expect(claudeMd!.content).toContain('/autopilot');
    expect(claudeMd!.content).toContain('/browser');
    expect(claudeMd!.content).toContain('/add-skill');
    expect(claudeMd!.content).toContain('/compress-docs');
  });

  it('should include code docs section in CLAUDE.md', () => {
    const result = scaffold(defaultOptions());
    const claudeMd = result.files.find((f) => f.path === 'CLAUDE.md');
    expect(claudeMd!.content).toContain('## Code Docs');
    expect(claudeMd!.content).toContain('.claude/docs/files/');
  });

  it('should include skill command files', () => {
    const result = scaffold(defaultOptions());
    const skillCommands = ['spec.md', 'task.md', 'test.md', 'doc.md', 'summary.md', 'autopilot.md', 'browser.md'];
    for (const cmd of skillCommands) {
      expect(result.files.some((f) => f.path === `.claude/commands/${cmd}`)).toBe(true);
    }
  });

  it('should include meta command files', () => {
    const result = scaffold(defaultOptions());
    expect(result.files.some((f) => f.path === '.claude/commands/add-skill.md')).toBe(true);
    expect(result.files.some((f) => f.path === '.claude/commands/compress-docs.md')).toBe(true);
  });

  it('should include skill agent files', () => {
    const result = scaffold(defaultOptions());
    const skillAgents = ['frontend-developer.md', 'backend-architect.md', 'file-documenter.md', 'test-writer.md'];
    for (const agent of skillAgents) {
      expect(result.files.some((f) => f.path === `.claude/agents/${agent}`)).toBe(true);
    }
  });

  it('should include new gitkeep directories', () => {
    const result = scaffold(defaultOptions());
    expect(result.files.some((f) => f.path === '.claude/specs/.gitkeep')).toBe(true);
    expect(result.files.some((f) => f.path === '.claude/docs/files/.gitkeep')).toBe(true);
    expect(result.files.some((f) => f.path === '.claude/summaries/.gitkeep')).toBe(true);
    expect(result.files.some((f) => f.path === '.claude/plans/.gitkeep')).toBe(true);
  });

  it('should include new gitignore patterns', () => {
    const result = scaffold(defaultOptions());
    const gitignore = result.files.find((f) => f.path === '.gitignore');
    expect(gitignore!.content).toContain('.claude/plans/');
    expect(gitignore!.content).toContain('.claude/summaries/*.html');
    expect(gitignore!.content).toContain('.claude/autopilot/');
  });

  it('should not include story.md or phased-plan.md commands (replaced by /task)', () => {
    const result = scaffold(defaultOptions());
    expect(result.files.some((f) => f.path === '.claude/commands/story.md')).toBe(false);
    expect(result.files.some((f) => f.path === '.claude/commands/phased-plan.md')).toBe(false);
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import { scaffold, writeScaffoldResult } from '../src/scaffold.js';
import { existsSync, readFileSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { ScaffoldOptions } from '../src/presets/types.js';

const PRESETS = ['nextjs', 'react'] as const;

function makeOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'nextjs',
    projectName: 'integration-test',
    targetDir: '/tmp/integration-test',
    includeCompound: false,
    includeLaunchd: false,
    includeHooks: true,
    includeScripts: false,
    dryRun: false,
    force: false,
    stateManagement: 'zustand',
    backend: 'none',
    orm: 'none',
    ...overrides,
  };
}

describe('Integration: full scaffold for each framework', () => {
  for (const preset of PRESETS) {
    it(`scaffold("${preset}") returns files, directories, and no errors`, () => {
      const result = scaffold(makeOptions({ preset }));

      expect(result.files.length).toBeGreaterThan(0);
      expect(result.directories.length).toBeGreaterThan(0);
      expect(Array.isArray(result.warnings)).toBe(true);

      // Every file must have a non-empty path and content
      for (const file of result.files) {
        expect(file.path).toBeTruthy();
        expect(file.content).toBeTruthy();
      }

      // Must include CLAUDE.md
      const claudeMd = result.files.find((f) => f.path === 'CLAUDE.md');
      expect(claudeMd).toBeDefined();

      // Must include .gitignore
      const gitignore = result.files.find((f) => f.path === '.gitignore');
      expect(gitignore).toBeDefined();

      // Must include memory files
      const memoryFiles = result.files.filter((f) => f.path.startsWith('.claude/memory'));
      expect(memoryFiles.length).toBeGreaterThan(0);

      // Must include command files
      const commandFiles = result.files.filter((f) => f.path.startsWith('.claude/commands'));
      expect(commandFiles.length).toBeGreaterThan(0);

      // Must include docs in .claude-docs/
      const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
      expect(docFiles.length).toBeGreaterThan(0);

      // Must NOT include old .claude/skills/
      const skillFiles = result.files.filter((f) => f.path.startsWith('.claude/skills/'));
      expect(skillFiles.length).toBe(0);
    });
  }
});

describe('Integration: write to temp directory', () => {
  const tempDirs: string[] = [];

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'cca-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tempDirs) {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
    }
    tempDirs.length = 0;
  });

  for (const preset of PRESETS) {
    it(`writes scaffold for "${preset}" to disk correctly`, async () => {
      const targetDir = createTempDir();
      const options = makeOptions({ preset, targetDir, includeHooks: true });
      const result = scaffold(options);
      await writeScaffoldResult(result, targetDir, false);

      // CLAUDE.md exists and contains expected content
      const claudeMdPath = join(targetDir, 'CLAUDE.md');
      expect(existsSync(claudeMdPath)).toBe(true);
      const claudeMdContent = readFileSync(claudeMdPath, 'utf-8');
      expect(claudeMdContent.length).toBeGreaterThan(0);
      expect(claudeMdContent).toContain('# Project:');
      expect(claudeMdContent).toContain('|root: ./.claude-docs');

      // .claude/ directory structure exists
      expect(existsSync(join(targetDir, '.claude'))).toBe(true);

      // .claude-docs/ has files
      expect(existsSync(join(targetDir, '.claude-docs'))).toBe(true);

      // .claude/memory/ has files
      const memoryDir = join(targetDir, '.claude', 'memory');
      expect(existsSync(memoryDir)).toBe(true);

      // .claude/rules/ has files (for presets that produce rules)
      const ruleFiles = result.files.filter((f) => f.path.startsWith('.claude/rules'));
      if (ruleFiles.length > 0) {
        const rulesDir = join(targetDir, '.claude', 'rules');
        expect(existsSync(rulesDir)).toBe(true);
        for (const rf of ruleFiles) {
          expect(existsSync(join(targetDir, rf.path))).toBe(true);
        }
      }

      // .claude/settings.json is valid JSON (hooks enabled)
      const settingsPath = join(targetDir, '.claude', 'settings.json');
      if (existsSync(settingsPath)) {
        const settingsContent = readFileSync(settingsPath, 'utf-8');
        expect(() => JSON.parse(settingsContent)).not.toThrow();
      }

      // .gitignore has claude-specific entries
      const gitignorePath = join(targetDir, '.gitignore');
      expect(existsSync(gitignorePath)).toBe(true);
      const gitignoreContent = readFileSync(gitignorePath, 'utf-8');
      expect(gitignoreContent).toContain('CLAUDE.local.md');
    });
  }

  it('writes executable scripts with correct permissions when includeScripts is true', async () => {
    const targetDir = createTempDir();
    const options = makeOptions({ targetDir, includeScripts: true });
    const result = scaffold(options);
    await writeScaffoldResult(result, targetDir, false);

    const executableFiles = result.files.filter((f) => f.executable);
    expect(executableFiles.length).toBeGreaterThan(0);
    for (const file of executableFiles) {
      const fullPath = join(targetDir, file.path);
      expect(existsSync(fullPath)).toBe(true);
      const stats = statSync(fullPath);
      // eslint-disable-next-line no-bitwise
      expect(stats.mode & 0o100).toBeTruthy();
    }
  });
});

describe('Integration: dry run mode', () => {
  const tempDirs: string[] = [];

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'cca-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tempDirs) {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
    }
    tempDirs.length = 0;
  });

  it('does NOT create files when dryRun is true', async () => {
    const targetDir = createTempDir();
    const options = makeOptions({ targetDir, includeHooks: true, includeScripts: true });
    const result = scaffold(options);
    await writeScaffoldResult(result, targetDir, true);

    expect(existsSync(join(targetDir, 'CLAUDE.md'))).toBe(false);
    expect(existsSync(join(targetDir, '.claude'))).toBe(false);
    expect(existsSync(join(targetDir, '.gitignore'))).toBe(false);
  });
});

describe('Integration: full options enabled', () => {
  const tempDirs: string[] = [];

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'cca-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tempDirs) {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
    }
    tempDirs.length = 0;
  });

  it('generates all artifacts when all options are enabled', async () => {
    const targetDir = createTempDir();
    const options = makeOptions({
      targetDir,
      includeHooks: true,
      includeScripts: true,
      includeCompound: true,
      includeLaunchd: true,
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    });
    const result = scaffold(options);
    await writeScaffoldResult(result, targetDir, false);

    // Core files
    expect(existsSync(join(targetDir, 'CLAUDE.md'))).toBe(true);
    expect(existsSync(join(targetDir, '.gitignore'))).toBe(true);
    expect(existsSync(join(targetDir, '.claude'))).toBe(true);

    // Hooks: settings.json must exist and be valid JSON
    const settingsPath = join(targetDir, '.claude', 'settings.json');
    expect(existsSync(settingsPath)).toBe(true);
    const settings = JSON.parse(readFileSync(settingsPath, 'utf-8'));
    expect(typeof settings).toBe('object');

    // Scripts must exist
    const scriptFiles = result.files.filter((f) => f.path.startsWith('scripts/'));
    expect(scriptFiles.length).toBeGreaterThan(0);
    for (const sf of scriptFiles) {
      expect(existsSync(join(targetDir, sf.path))).toBe(true);
    }

    // Launchd plist files must exist
    const plistFiles = result.files.filter((f) => f.path.endsWith('.plist'));
    expect(plistFiles.length).toBeGreaterThan(0);
    for (const pf of plistFiles) {
      expect(existsSync(join(targetDir, pf.path))).toBe(true);
    }

    // Memory files must exist
    const memoryFiles = result.files.filter((f) => f.path.startsWith('.claude/memory'));
    expect(memoryFiles.length).toBeGreaterThan(0);

    // Command files must exist
    const commandFiles = result.files.filter((f) => f.path.startsWith('.claude/commands'));
    expect(commandFiles.length).toBeGreaterThan(0);

    // Docs in .claude-docs/
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    expect(docFiles.length).toBeGreaterThan(0);

    // Total file count should be larger than minimal
    expect(result.files.length).toBeGreaterThan(8);
  });
});

describe('Integration: minimal options', () => {
  const tempDirs: string[] = [];

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'cca-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tempDirs) {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
    }
    tempDirs.length = 0;
  });

  it('generates only core artifacts when all optional features are disabled', async () => {
    const targetDir = createTempDir();
    const options = makeOptions({
      targetDir,
      includeHooks: false,
      includeScripts: false,
      includeCompound: false,
      includeLaunchd: false,
      stateManagement: 'none',
      backend: 'none',
      orm: 'none',
    });
    const result = scaffold(options);
    await writeScaffoldResult(result, targetDir, false);

    // Core files must still exist
    expect(existsSync(join(targetDir, 'CLAUDE.md'))).toBe(true);
    expect(existsSync(join(targetDir, '.gitignore'))).toBe(true);
    expect(existsSync(join(targetDir, '.claude'))).toBe(true);

    // No settings.json (hooks disabled)
    const settingsFiles = result.files.filter((f) => f.path.includes('settings.json'));
    expect(settingsFiles.length).toBe(0);

    // No script files
    const scriptFiles = result.files.filter((f) => f.path.startsWith('scripts/'));
    expect(scriptFiles.length).toBe(0);

    // No plist files
    const plistFiles = result.files.filter((f) => f.path.endsWith('.plist'));
    expect(plistFiles.length).toBe(0);

    // Memory and commands still present
    const memoryFiles = result.files.filter((f) => f.path.startsWith('.claude/memory'));
    expect(memoryFiles.length).toBeGreaterThan(0);
    const commandFiles = result.files.filter((f) => f.path.startsWith('.claude/commands'));
    expect(commandFiles.length).toBeGreaterThan(0);

    expect(Array.isArray(result.warnings)).toBe(true);
  });
});

describe('Integration: sub-choice variations', () => {
  it('nextjs with full stack generates all docs', () => {
    const result = scaffold(makeOptions({
      preset: 'nextjs',
      stateManagement: 'zustand',
      backend: 'nestjs',
      orm: 'drizzle',
    }));
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    expect(docFiles).toHaveLength(8); // nextjs-patterns + zustand + nestjs + testcontainers + drizzle + msw + vitest + tanstack
  });

  it('react with no sub-choices generates minimal docs', () => {
    const result = scaffold(makeOptions({
      preset: 'react',
      stateManagement: 'none',
      backend: 'none',
      orm: 'none',
    }));
    const docFiles = result.files.filter((f) => f.path.startsWith('.claude-docs/'));
    expect(docFiles).toHaveLength(4); // bff-patterns + msw + vitest + tanstack
  });
});

import { mkdirSync, writeFileSync, chmodSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { getPreset } from './presets/index.js';
import {
  generateClaudeMd,
  generateRules,
  generateMemory,
  generateHooks,
  generateCommands,
  generateScripts,
  updateGitignore,
  generateLaunchd,
  generateAgents,
  generatePhaseContext,
  generateLocalMd,
  generateDocs,
  resolveSelectedDocs,
  generateReviewCommand,
  generateTasks,
  generateSkills,
  generateSkillAgents,
  generateMetaCommands,
} from './generators/index.js';
import type { ScaffoldOptions, ScaffoldResult, GeneratedFile } from './presets/types.js';

export function scaffold(options: ScaffoldOptions): ScaffoldResult {
  const preset = getPreset(options.preset);
  const files: GeneratedFile[] = [];
  const warnings: string[] = [];

  // Resolve which docs to include based on sub-choices
  const selectedDocs = resolveSelectedDocs(options);

  // Always generate: CLAUDE.md, rules, memory, commands
  files.push(generateClaudeMd(preset, options, selectedDocs));
  files.push(...generateRules(preset));
  files.push(...generateMemory(options));
  files.push(...generateCommands(preset));

  // Conditionally generate hooks
  if (options.includeHooks) {
    files.push(generateHooks(preset));
  }

  // Conditionally generate scripts
  if (options.includeScripts || options.includeCompound) {
    files.push(...generateScripts(options));
  }

  // Conditionally generate launchd
  if (options.includeLaunchd || options.includeCompound) {
    files.push(...generateLaunchd(options));
    if (process.platform !== 'darwin') {
      warnings.push('launchd plists are macOS-only and will not work on this platform');
    }
  }

  // Always generate: agents, docs, phase-context, local-md, temp directories
  files.push(...generateAgents(selectedDocs));
  files.push(...generateDocs(selectedDocs));
  files.push(generatePhaseContext());
  files.push(generateLocalMd());
  files.push(...generateReviewCommand());
  files.push(...generateTasks());
  files.push(...generateSkills());
  files.push(...generateSkillAgents());
  files.push(...generateMetaCommands());
  files.push({ path: '.claude/temp/.gitkeep', content: '# Sub-agent reports directory\n' });
  files.push({ path: '.claude/logs/.gitkeep', content: '# Log files directory\n' });
  files.push({ path: 'reports/.gitkeep', content: '# Prioritized reports for compound loop\n' });
  files.push({ path: '.claude/specs/.gitkeep', content: '# Product specifications directory\n' });
  files.push({ path: '.claude/docs/files/.gitkeep', content: '# Per-file JSON documentation\n' });
  files.push({ path: '.claude/summaries/.gitkeep', content: '# HTML documentation summaries\n' });
  files.push({ path: '.claude/plans/.gitkeep', content: '# Implementation plans directory\n' });

  // Always generate .gitignore update
  let existingGitignore = '';
  const gitignorePath = join(options.targetDir, '.gitignore');
  if (existsSync(gitignorePath)) {
    try {
      existingGitignore = readFileSync(gitignorePath, 'utf-8');
    } catch {
      // ignore read errors
    }
  }
  files.push({
    path: '.gitignore',
    content: updateGitignore(existingGitignore),
  });

  // Extract unique directories from file paths
  const dirSet = new Set<string>();
  for (const file of files) {
    const dir = dirname(file.path);
    if (dir && dir !== '.') {
      // Add the directory and all parent directories
      const parts = dir.split('/');
      for (let i = 1; i <= parts.length; i++) {
        dirSet.add(parts.slice(0, i).join('/'));
      }
    }
  }
  const directories = [...dirSet].sort();

  return { files, directories, warnings };
}

export async function writeScaffoldResult(
  result: ScaffoldResult,
  targetDir: string,
  dryRun: boolean,
): Promise<void> {
  if (dryRun) {
    console.log('Dry run — the following would be created:');
    for (const dir of result.directories) {
      console.log(`  mkdir ${join(targetDir, dir)}`);
    }
    for (const file of result.files) {
      console.log(`  write ${join(targetDir, file.path)}${file.executable ? ' (executable)' : ''}`);
    }
    if (result.warnings.length > 0) {
      console.log('Warnings:');
      for (const w of result.warnings) {
        console.log(`  ⚠ ${w}`);
      }
    }
    return;
  }

  // Create directories
  for (const dir of result.directories) {
    mkdirSync(join(targetDir, dir), { recursive: true });
  }

  // Write files
  for (const file of result.files) {
    const fullPath = join(targetDir, file.path);
    // Ensure parent dir exists
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, file.content, 'utf-8');
    if (file.executable) {
      chmodSync(fullPath, 0o755);
    }
  }
}

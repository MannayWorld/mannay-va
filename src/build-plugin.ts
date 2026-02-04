#!/usr/bin/env tsx
/**
 * Build script that generates the Claude Code plugin distribution.
 *
 * Calls the existing generators and remaps their output paths so the
 * result is a standalone plugin directory (plugin/) that can be installed
 * via `claude plugin install`.
 */

import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createBasePreset } from './presets/base.js';
import {
  generateCommands,
  generateReviewCommand,
  generateTasks,
  generateSkills,
  generateSkillAgents,
  generateMetaCommands,
} from './generators/index.js';
import type { GeneratedFile } from './presets/types.js';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const PLUGIN_DIR = join(import.meta.dirname, '..', 'plugin');

const PLUGIN_MANIFEST = {
  name: 'create-claude-agency',
  description:
    '18 slash commands and 6 specialist agents for structured Claude Code development workflows',
  version: '1.0.0',
  author: { name: 'mannay' },
  repository: 'https://github.com/mannay/create-claude-agency',
  license: 'MIT',
  keywords: ['scaffold', 'dev-agency', 'workflow', 'agents'],
};

// ---------------------------------------------------------------------------
// Path remapping
// ---------------------------------------------------------------------------

/**
 * Convert a scaffolder path (`.claude/commands/foo.md`) into the plugin-
 * relative equivalent (`commands/foo.md`).  Files that don't belong in
 * the plugin (e.g. tasks.json, .gitkeep) return `null`.
 */
function remapPath(original: string): string | null {
  // Skip non-command / non-agent artefacts
  if (original.endsWith('.json')) return null;
  if (original.endsWith('.gitkeep')) return null;

  // .claude/commands/X.md  →  commands/X.md
  if (original.includes('.claude/commands/')) {
    return original.replace(/^\.claude\/commands\//, 'commands/');
  }

  // .claude/agents/X.md  →  agents/X.md
  if (original.includes('.claude/agents/')) {
    return original.replace(/^\.claude\/agents\//, 'agents/');
  }

  return null;
}

// ---------------------------------------------------------------------------
// README generation
// ---------------------------------------------------------------------------

function generatePluginReadme(
  commands: string[],
  agents: string[],
): string {
  const cmdList = commands.map((c) => `- \`/${c}\``).join('\n');
  const agentList = agents.map((a) => `- ${a}`).join('\n');

  return `# create-claude-agency — Claude Code Plugin

${PLUGIN_MANIFEST.description}

## Installation

\`\`\`bash
claude plugin install create-claude-agency
\`\`\`

Or point to the local directory during development:

\`\`\`bash
claude --plugin-dir ./plugin
\`\`\`

## Commands (${commands.length})

${cmdList}

## Agents (${agents.length})

${agentList}

## About

This plugin is generated from the [create-claude-agency](${PLUGIN_MANIFEST.repository}) scaffolder.
All commands and agents are framework-agnostic and reusable across projects.

## License

MIT
`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function build(): void {
  // Use base preset (framework-agnostic) for generators that require one
  const preset = createBasePreset();

  // Collect generated files from all relevant generators
  const rawFiles: GeneratedFile[] = [
    ...generateCommands(preset),
    ...generateReviewCommand(),
    ...generateTasks(),
    ...generateSkills(),
    ...generateSkillAgents(),
    ...generateMetaCommands(),
  ];

  // Remap paths, filtering out non-plugin artefacts
  const pluginFiles: { path: string; content: string }[] = [];
  for (const file of rawFiles) {
    const mapped = remapPath(file.path);
    if (mapped) {
      pluginFiles.push({ path: mapped, content: file.content });
    }
  }

  // Derive command / agent names for the README
  const commandNames = pluginFiles
    .filter((f) => f.path.startsWith('commands/'))
    .map((f) => f.path.replace('commands/', '').replace('.md', ''))
    .sort();

  const agentNames = pluginFiles
    .filter((f) => f.path.startsWith('agents/'))
    .map((f) => f.path.replace('agents/', '').replace('.md', '').replace(/-/g, ' '))
    .map((n) => n.replace(/\b\w/g, (c) => c.toUpperCase()))
    .sort();

  // Clean previous build
  rmSync(PLUGIN_DIR, { recursive: true, force: true });

  // Write plugin files
  for (const file of pluginFiles) {
    const dest = join(PLUGIN_DIR, file.path);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, file.content, 'utf-8');
  }

  // Write plugin.json manifest
  const manifestDir = join(PLUGIN_DIR, '.claude-plugin');
  mkdirSync(manifestDir, { recursive: true });
  writeFileSync(
    join(manifestDir, 'plugin.json'),
    JSON.stringify(PLUGIN_MANIFEST, null, 2) + '\n',
    'utf-8',
  );

  // Write README
  writeFileSync(
    join(PLUGIN_DIR, 'README.md'),
    generatePluginReadme(commandNames, agentNames),
    'utf-8',
  );

  // Summary
  console.log(`Plugin built → ${PLUGIN_DIR}`);
  console.log(`  commands/ : ${commandNames.length} files`);
  console.log(`  agents/   : ${agentNames.length} files`);
  console.log(`  manifest  : .claude-plugin/plugin.json`);
  console.log(`  readme    : README.md`);
}

build();

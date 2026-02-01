import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { resolve, basename } from 'node:path';
import { getAvailablePresets } from './presets/index.js';
import { detectFramework } from './detect.js';
import { scaffold, writeScaffoldResult } from './scaffold.js';
import type { ScaffoldOptions } from './presets/types.js';

export interface ParsedCliOptions {
  preset?: string;
  name?: string;
  dir: string;
  hooks: boolean;
  scripts: boolean;
  compound: boolean;
  launchd: boolean;
  dryRun: boolean;
  force: boolean;
  detect: boolean;
  state?: string;
  backend?: string;
  orm?: string;
}

export function parseCliArgs(argv: string[]): ParsedCliOptions {
  const program = new Command();
  program
    .name('create-claude-agency')
    .description('Scaffold the complete Claude Code Dev Agency setup for any project')
    .version('1.0.0')
    .option('-p, --preset <name>', 'Framework preset')
    .option('-n, --name <name>', 'Project name')
    .option('-d, --dir <path>', 'Target directory', '.')
    .option('--no-hooks', 'Skip hooks')
    .option('--no-scripts', 'Skip scripts')
    .option('--no-compound', 'Skip compound learning loop')
    .option('--launchd', 'Include launchd plists (macOS only)', false)
    .option('--dry-run', 'Preview without writing files', false)
    .option('--force', 'Overwrite existing files', false)
    .option('--detect', 'Auto-detect framework from target directory', false)
    .option('--state <choice>', 'State management (zustand|none)', 'zustand')
    .option('--backend <choice>', 'Backend framework (nestjs|express|none)', 'none')
    .option('--orm <choice>', 'ORM choice (drizzle|prisma|none)', 'none')
    .exitOverride();

  program.parse(argv, { from: 'user' });
  const opts = program.opts();

  return {
    preset: opts.preset,
    name: opts.name,
    dir: opts.dir ?? '.',
    hooks: opts.hooks ?? true,
    scripts: opts.scripts ?? true,
    compound: opts.compound ?? true,
    launchd: opts.launchd ?? false,
    dryRun: opts.dryRun ?? false,
    force: opts.force ?? false,
    detect: opts.detect ?? false,
    state: opts.state,
    backend: opts.backend,
    orm: opts.orm,
  };
}

async function promptForOptions(parsed: ParsedCliOptions): Promise<ScaffoldOptions> {
  const presets = getAvailablePresets();

  // If preset is provided, skip interactive mode
  if (parsed.preset) {
    const targetDir = resolve(parsed.dir);
    return {
      preset: parsed.preset,
      projectName: parsed.name ?? basename(targetDir),
      targetDir,
      includeHooks: parsed.hooks,
      includeScripts: parsed.scripts,
      includeCompound: parsed.compound,
      includeLaunchd: parsed.launchd,
      dryRun: parsed.dryRun,
      force: parsed.force,
      stateManagement: (parsed.state as ScaffoldOptions['stateManagement']) ?? 'zustand',
      backend: (parsed.backend as ScaffoldOptions['backend']) ?? 'none',
      orm: (parsed.orm as ScaffoldOptions['orm']) ?? 'none',
    };
  }

  // Interactive mode
  interface Answers {
    dir: string;
    name: string;
    presetChoice: string;
    preset?: string;
    includeHooks: boolean;
    includeCompound: boolean;
    includeLaunchd?: boolean;
  }

  const dirAnswer = await inquirer.prompt<{ dir: string }>([
    { type: 'input', name: 'dir', message: 'Target directory:', default: parsed.dir },
  ]);

  const nameAnswer = await inquirer.prompt<{ name: string }>([
    { type: 'input', name: 'name', message: 'Project name:', default: basename(resolve(dirAnswer.dir)) },
  ]);

  const presetChoiceAnswer = await inquirer.prompt<{ presetChoice: string }>([
    {
      type: 'list',
      name: 'presetChoice',
      message: 'How would you like to select a preset?',
      choices: [
        { name: 'Auto-detect from project', value: 'detect' },
        { name: 'Choose manually', value: 'manual' },
      ],
    },
  ]);

  let selectedPreset: string | undefined;
  if (presetChoiceAnswer.presetChoice === 'manual') {
    const presetAnswer = await inquirer.prompt<{ preset: string }>([
      { type: 'list', name: 'preset', message: 'Select framework preset:', choices: presets },
    ]);
    selectedPreset = presetAnswer.preset;
  }

  // Sub-choice prompts
  const subChoices = await inquirer.prompt<{
    stateManagement: string;
    backend: string;
    orm: string;
  }>([
    {
      type: 'list',
      name: 'stateManagement',
      message: 'State management:',
      choices: [
        { name: 'Zustand', value: 'zustand' },
        { name: 'None', value: 'none' },
      ],
    },
    {
      type: 'list',
      name: 'backend',
      message: 'Backend framework:',
      choices: [
        { name: 'NestJS', value: 'nestjs' },
        { name: 'Express', value: 'express' },
        { name: 'None', value: 'none' },
      ],
    },
    {
      type: 'list',
      name: 'orm',
      message: 'ORM:',
      choices: [
        { name: 'Drizzle', value: 'drizzle' },
        { name: 'Prisma', value: 'prisma' },
        { name: 'None', value: 'none' },
      ],
    },
  ]);

  const featureAnswers = await inquirer.prompt<{ includeHooks: boolean; includeCompound: boolean }>([
    { type: 'confirm', name: 'includeHooks', message: 'Include hooks?', default: true },
    { type: 'confirm', name: 'includeCompound', message: 'Include compound learning scripts?', default: true },
  ]);

  let includeLaunchd = false;
  if (process.platform === 'darwin') {
    const launchdAnswer = await inquirer.prompt<{ includeLaunchd: boolean }>([
      { type: 'confirm', name: 'includeLaunchd', message: 'Include launchd automation? (macOS only)', default: false },
    ]);
    includeLaunchd = launchdAnswer.includeLaunchd;
  }

  const answers: Answers = {
    dir: dirAnswer.dir,
    name: nameAnswer.name,
    presetChoice: presetChoiceAnswer.presetChoice,
    preset: selectedPreset,
    includeHooks: featureAnswers.includeHooks,
    includeCompound: featureAnswers.includeCompound,
    includeLaunchd,
  };

  const targetDir = resolve(answers.dir);
  let preset: string = answers.preset ?? 'base';

  if (answers.presetChoice === 'detect' || parsed.detect) {
    const spinner = ora('Detecting framework...').start();
    const detected = await detectFramework(targetDir);
    if (detected === 'unknown') {
      spinner.warn('Could not detect framework, defaulting to base');
      preset = 'base';
    } else {
      spinner.succeed(`Detected: ${detected}`);
      preset = detected;
    }
  }

  return {
    preset,
    projectName: answers.name,
    targetDir,
    includeHooks: answers.includeHooks ?? true,
    includeScripts: answers.includeCompound ?? true,
    includeCompound: answers.includeCompound ?? true,
    includeLaunchd: answers.includeLaunchd ?? false,
    dryRun: parsed.dryRun,
    force: parsed.force,
    stateManagement: subChoices.stateManagement as ScaffoldOptions['stateManagement'],
    backend: subChoices.backend as ScaffoldOptions['backend'],
    orm: subChoices.orm as ScaffoldOptions['orm'],
  };
}

export async function run(argv: string[]): Promise<void> {
  const parsed = parseCliArgs(argv.slice(2));

  let options: ScaffoldOptions;

  // Auto-detect if --detect flag used with preset not set
  if (parsed.detect && !parsed.preset) {
    const targetDir = resolve(parsed.dir);
    const spinner = ora('Detecting framework...').start();
    const detected = await detectFramework(targetDir);
    if (detected === 'unknown') {
      spinner.warn('Could not detect framework, defaulting to base');
      parsed.preset = 'base';
    } else {
      spinner.succeed(`Detected: ${detected}`);
      parsed.preset = detected;
    }
  }

  if (parsed.preset) {
    // Non-interactive: all needed info provided
    const targetDir = resolve(parsed.dir);
    options = {
      preset: parsed.preset,
      projectName: parsed.name ?? basename(targetDir),
      targetDir,
      includeHooks: parsed.hooks,
      includeScripts: parsed.scripts,
      includeCompound: parsed.compound,
      includeLaunchd: parsed.launchd,
      dryRun: parsed.dryRun,
      force: parsed.force,
      stateManagement: (parsed.state as ScaffoldOptions['stateManagement']) ?? 'zustand',
      backend: (parsed.backend as ScaffoldOptions['backend']) ?? 'none',
      orm: (parsed.orm as ScaffoldOptions['orm']) ?? 'none',
    };
  } else {
    // Interactive mode
    options = await promptForOptions(parsed);
  }

  console.log(chalk.bold(`\nScaffolding Claude Agency for ${chalk.cyan(options.projectName)}...\n`));

  const spinner = ora('Generating files...').start();
  try {
    const result = scaffold(options);
    spinner.succeed(`Generated ${result.files.length} files in ${result.directories.length} directories`);

    if (result.warnings.length > 0) {
      for (const w of result.warnings) {
        console.log(chalk.yellow(`  Warning: ${w}`));
      }
    }

    await writeScaffoldResult(result, options.targetDir, options.dryRun);

    if (options.dryRun) {
      console.log(chalk.dim('\nDry run complete. No files were written.'));
    } else {
      console.log(chalk.green('\nDone! Claude Agency setup is ready.'));
      console.log(chalk.dim(`Files written to ${options.targetDir}`));
    }
  } catch (err) {
    spinner.fail('Scaffold failed');
    console.error(chalk.red(err instanceof Error ? err.message : String(err)));
    process.exitCode = 1;
  }
}

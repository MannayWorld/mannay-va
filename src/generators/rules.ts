import type { Preset, GeneratedFile } from '../presets/types.js';

export function generateRules(preset: Preset): GeneratedFile[] {
  return preset.rulesFiles.map((rule) => {
    const frontmatter = [
      '---',
      'paths:',
      ...rule.paths.map((p) => `  - ${p}`),
      '---',
    ].join('\n');

    return {
      path: `.claude/rules/${rule.filename}`,
      content: `${frontmatter}\n\n${rule.content}\n`,
    };
  });
}

import type { GeneratedFile } from '../presets/types.js';

export function generateLocalMd(): GeneratedFile {
  return {
    path: 'CLAUDE.local.md',
    content: `# Local Claude Preferences (gitignored)

## Personal Preferences
- TODO: Add your personal coding preferences here
- TODO: Add editor-specific settings

## Local Overrides
- TODO: Override any CLAUDE.md settings for your local environment

## Notes
This file is gitignored and will not be committed.
Use it for personal preferences that shouldn't affect the team.
`,
  };
}

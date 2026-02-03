const CLAUDE_GITIGNORE_ENTRIES = [
  'CLAUDE.local.md',
  '.claude/settings.local.json',
  '.claude/temp/',
  '.claude/plans/',
  '.claude/summaries/*.html',
  '.claude/autopilot/',
  'logs/',
];

const HEADER = '# Claude Code local files';

export function generateGitignoreEntries(): string[] {
  return [...CLAUDE_GITIGNORE_ENTRIES];
}

export function updateGitignore(existingContent: string): string {
  // Check if entries are already present
  const hasEntries = CLAUDE_GITIGNORE_ENTRIES.every((entry) =>
    existingContent.includes(entry),
  );

  if (hasEntries) {
    return existingContent;
  }

  const block = [HEADER, ...CLAUDE_GITIGNORE_ENTRIES].join('\n');

  if (!existingContent || existingContent.trim() === '') {
    return block + '\n';
  }

  const separator = existingContent.endsWith('\n') ? '\n' : '\n\n';
  return existingContent + separator + block + '\n';
}

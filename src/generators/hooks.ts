import type { Preset, GeneratedFile } from '../presets/types.js';

interface LanguageConfig {
  protectedPaths: string[];
  formatter: string;
}

function getLanguageConfig(language: Preset['language']): LanguageConfig {
  switch (language) {
    case 'typescript':
    case 'javascript':
      return {
        protectedPaths: ['.env', '.git/', 'node_modules/'],
        formatter: 'npx prettier --write "$f" 2>/dev/null',
      };
    case 'python':
      return {
        protectedPaths: ['.env', '.git/', '__pycache__/', '.venv/'],
        formatter: 'python3 -m black "$f" 2>/dev/null',
      };
    case 'rust':
      return {
        protectedPaths: ['.env', '.git/', 'target/'],
        formatter: 'rustfmt "$f" 2>/dev/null',
      };
    case 'csharp':
      return {
        protectedPaths: ['.env', '.git/', 'bin/', 'obj/'],
        formatter: 'dotnet format "$f" 2>/dev/null',
      };
  }
}

export function generateHooks(preset: Preset): GeneratedFile {
  const config = getLanguageConfig(preset.language);

  const protectedCheck = config.protectedPaths
    .map((p) => `[[ "$f" == ${p}* ]]`)
    .join(' || ');

  const preToolCommand = `f=$(echo "$TOOL_INPUT" | jq -r '.file_path // .path // empty') && [ -n "$f" ] && (${protectedCheck}) && echo "BLOCKED: Protected path $f" && exit 1 || true`;

  const postToolCommand = `f=$(echo "$TOOL_INPUT" | jq -r '.file_path // .path // empty') && [ -n "$f" ] && [ -f "$f" ] && ${config.formatter} || true`;

  const settings = {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Edit|Write',
          hooks: [
            {
              type: 'command',
              command: preToolCommand,
            },
          ],
        },
      ],
      PostToolUse: [
        {
          matcher: 'Edit|Write',
          hooks: [
            {
              type: 'command',
              command: postToolCommand,
            },
          ],
        },
      ],
      Stop: [
        {
          matcher: '',
          hooks: [
            {
              type: 'command',
              command: 'echo "Session completed at $(date)" >> .claude/memory/session-log.txt',
            },
          ],
        },
      ],
      Notification: [
        {
          matcher: '',
          hooks: [
            {
              type: 'command',
              command:
                "osascript -e 'display notification \"Claude needs attention\" with title \"Claude Code\"' 2>/dev/null || notify-send 'Claude Code' 'Needs attention' 2>/dev/null || true",
            },
          ],
        },
      ],
    },
  };

  return {
    path: '.claude/settings.json',
    content: JSON.stringify(settings, null, 2) + '\n',
  };
}

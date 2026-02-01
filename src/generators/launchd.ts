import type { ScaffoldOptions, GeneratedFile } from '../presets/types.js';

function plistTemplate(
  label: string,
  programArgs: string[],
  hour: number,
  minute: number,
  targetDir: string,
): string {
  const argsXml = programArgs
    .map((arg) => `        <string>${arg}</string>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>${label}</string>
    <key>ProgramArguments</key>
    <array>
${argsXml}
    </array>
    <key>WorkingDirectory</key>
    <string>${targetDir}</string>
    <key>StartCalendarInterval</key>
    <dict>
        <key>Hour</key>
        <integer>${hour}</integer>
        <key>Minute</key>
        <integer>${minute}</integer>
    </dict>
    <key>StandardOutPath</key>
    <string>${targetDir}/logs/${label}.log</string>
    <key>StandardErrorPath</key>
    <string>${targetDir}/logs/${label}.error.log</string>
    <key>EnvironmentVariables</key>
    <dict>
        <key>PATH</key>
        <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
    </dict>
</dict>
</plist>
`;
}

export function generateLaunchd(options: ScaffoldOptions): GeneratedFile[] {
  const user = process.env.USER || 'user';
  const targetDir = options.targetDir;
  const prefix = `com.${user}.claude`;

  return [
    {
      path: `launchd/${prefix}.compound-review.plist`,
      content: plistTemplate(
        `${prefix}.compound-review`,
        ['/bin/bash', `${targetDir}/scripts/compound/daily-review.sh`],
        22,
        30,
        targetDir,
      ),
    },
    {
      path: `launchd/${prefix}.auto-compound.plist`,
      content: plistTemplate(
        `${prefix}.auto-compound`,
        ['/bin/bash', `${targetDir}/scripts/compound/auto-compound.sh`],
        23,
        0,
        targetDir,
      ),
    },
    {
      path: `launchd/${prefix}.caffeinate.plist`,
      content: plistTemplate(
        `${prefix}.caffeinate`,
        ['/usr/bin/caffeinate', '-i', '-t', '32400'],
        17,
        0,
        targetDir,
      ),
    },
  ];
}

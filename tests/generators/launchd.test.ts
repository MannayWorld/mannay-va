import { describe, it, expect } from 'vitest';
import { generateLaunchd } from '../../src/generators/launchd.js';
import type { ScaffoldOptions } from '../../src/presets/types.js';

function mockOptions(overrides?: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    preset: 'test', projectName: 'Test App', targetDir: '/tmp/test',
    includeCompound: true, includeLaunchd: true, includeHooks: true,
    includeScripts: true, dryRun: false, force: false,
    ...overrides,
  };
}

describe('generateLaunchd', () => {
  it('should generate 3 plist files', () => {
    const result = generateLaunchd(mockOptions());
    expect(result).toHaveLength(3);
  });

  it('should generate compound-review plist', () => {
    const result = generateLaunchd(mockOptions());
    const review = result.find(f => f.path.includes('compound-review'));
    expect(review).toBeDefined();
    expect(review!.content).toContain('<?xml');
    expect(review!.content).toContain('plist');
  });

  it('should generate auto-compound plist', () => {
    const result = generateLaunchd(mockOptions());
    const auto = result.find(f => f.path.includes('auto-compound'));
    expect(auto).toBeDefined();
    expect(auto!.content).toContain('<?xml');
  });

  it('should generate caffeinate plist', () => {
    const result = generateLaunchd(mockOptions());
    const caff = result.find(f => f.path.includes('caffeinate'));
    expect(caff).toBeDefined();
    expect(caff!.content).toContain('<?xml');
  });

  it('should have valid XML structure', () => {
    const result = generateLaunchd(mockOptions());
    for (const file of result) {
      expect(file.content).toContain('<?xml version="1.0"');
      expect(file.content).toContain('<plist');
      expect(file.content).toContain('</plist>');
      expect(file.content).toContain('<dict>');
    }
  });

  it('should include correct scheduled times', () => {
    const result = generateLaunchd(mockOptions());
    const review = result.find(f => f.path.includes('compound-review'))!;
    expect(review.content).toContain('22');
    expect(review.content).toContain('30');

    const auto = result.find(f => f.path.includes('auto-compound'))!;
    expect(auto.content).toContain('23');

    const caff = result.find(f => f.path.includes('caffeinate'))!;
    expect(caff.content).toContain('17');
  });

  it('should include the target directory path', () => {
    const result = generateLaunchd(mockOptions({ targetDir: '/home/user/myproject' }));
    for (const file of result) {
      expect(file.content).toContain('/home/user/myproject');
    }
  });

  it('should include EnvironmentVariables with PATH', () => {
    const result = generateLaunchd(mockOptions());
    for (const file of result) {
      expect(file.content).toContain('<key>EnvironmentVariables</key>');
      expect(file.content).toContain('<key>PATH</key>');
      expect(file.content).toContain('/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin');
    }
  });
});

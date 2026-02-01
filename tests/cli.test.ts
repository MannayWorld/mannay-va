import { describe, it, expect } from 'vitest';
import { parseCliArgs } from '../src/cli.js';
import { getAvailablePresets } from '../src/presets/index.js';

describe('parseCliArgs', () => {
  it('should parse --preset flag', () => {
    const opts = parseCliArgs(['--preset', 'nextjs']);
    expect(opts.preset).toBe('nextjs');
  });

  it('should parse -p shorthand for preset', () => {
    const opts = parseCliArgs(['-p', 'react']);
    expect(opts.preset).toBe('react');
  });

  it('should parse --dir flag', () => {
    const opts = parseCliArgs(['--dir', '/tmp/my-project']);
    expect(opts.dir).toBe('/tmp/my-project');
  });

  it('should parse -d shorthand for dir', () => {
    const opts = parseCliArgs(['-d', './foo']);
    expect(opts.dir).toBe('./foo');
  });

  it('should parse --name flag', () => {
    const opts = parseCliArgs(['--name', 'my-project']);
    expect(opts.name).toBe('my-project');
  });

  it('should parse -n shorthand for name', () => {
    const opts = parseCliArgs(['-n', 'cool-app']);
    expect(opts.name).toBe('cool-app');
  });

  it('should parse --dry-run flag', () => {
    const opts = parseCliArgs(['--dry-run']);
    expect(opts.dryRun).toBe(true);
  });

  it('should default dry-run to false', () => {
    const opts = parseCliArgs([]);
    expect(opts.dryRun).toBe(false);
  });

  it('should parse --force flag', () => {
    const opts = parseCliArgs(['--force']);
    expect(opts.force).toBe(true);
  });

  it('should default dir to current directory', () => {
    const opts = parseCliArgs([]);
    expect(opts.dir).toBe('.');
  });

  it('should parse --detect flag', () => {
    const opts = parseCliArgs(['--detect']);
    expect(opts.detect).toBe(true);
  });

  it('should default detect to false', () => {
    const opts = parseCliArgs([]);
    expect(opts.detect).toBe(false);
  });

  it('should parse --no-hooks flag', () => {
    const opts = parseCliArgs(['--no-hooks']);
    expect(opts.hooks).toBe(false);
  });

  it('should default hooks to true', () => {
    const opts = parseCliArgs([]);
    expect(opts.hooks).toBe(true);
  });

  it('should parse --no-scripts flag', () => {
    const opts = parseCliArgs(['--no-scripts']);
    expect(opts.scripts).toBe(false);
  });

  it('should parse --no-compound flag', () => {
    const opts = parseCliArgs(['--no-compound']);
    expect(opts.compound).toBe(false);
  });

  it('should parse --launchd flag', () => {
    const opts = parseCliArgs(['--launchd']);
    expect(opts.launchd).toBe(true);
  });

  it('should default launchd to false', () => {
    const opts = parseCliArgs([]);
    expect(opts.launchd).toBe(false);
  });
});

describe('available presets', () => {
  it('should include the expected set of presets', () => {
    const presets = getAvailablePresets();
    expect(presets).toContain('nextjs');
    expect(presets).toContain('react');
    expect(presets).toContain('react-native');
    expect(presets).toContain('python');
    expect(presets).toContain('rust');
    expect(presets).toContain('csharp');
  });

  it('should have exactly 6 presets', () => {
    const presets = getAvailablePresets();
    expect(presets).toHaveLength(6);
  });
});

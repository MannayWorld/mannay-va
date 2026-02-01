import { describe, it, expect } from 'vitest';
import { getPreset, getAvailablePresets } from '../../src/presets/index.js';

describe('Preset Registry', () => {
  describe('getAvailablePresets', () => {
    it('returns all framework presets (not base)', () => {
      const presets = getAvailablePresets();
      expect(presets).toContain('nextjs');
      expect(presets).toContain('react');
      expect(presets).toContain('react-native');
      expect(presets).toContain('python');
      expect(presets).toContain('rust');
      expect(presets).toContain('csharp');
      expect(presets).not.toContain('base');
    });

    it('returns exactly 6 presets', () => {
      expect(getAvailablePresets()).toHaveLength(6);
    });
  });

  describe('getPreset', () => {
    it('returns the correct preset for each name', () => {
      expect(getPreset('nextjs').name).toBe('nextjs');
      expect(getPreset('react').name).toBe('react');
      expect(getPreset('react-native').name).toBe('react-native');
      expect(getPreset('python').name).toBe('python');
      expect(getPreset('rust').name).toBe('rust');
      expect(getPreset('csharp').name).toBe('csharp');
    });

    it('returns the base preset', () => {
      expect(getPreset('base').name).toBe('base');
    });

    it('throws for unknown preset', () => {
      expect(() => getPreset('unknown')).toThrow('Unknown preset: unknown');
    });

    it('error message lists available presets', () => {
      expect(() => getPreset('bad')).toThrow('Available:');
    });
  });
});

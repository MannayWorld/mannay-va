import { describe, it, expect } from 'vitest';
import { getPreset, getAvailablePresets } from '../../src/presets/index.js';

describe('Preset Registry', () => {
  describe('getAvailablePresets', () => {
    it('returns all framework presets (not base)', () => {
      const presets = getAvailablePresets();
      expect(presets).toContain('nextjs');
      expect(presets).toContain('react');
      expect(presets).not.toContain('base');
    });

    it('returns exactly 2 presets', () => {
      expect(getAvailablePresets()).toHaveLength(2);
    });
  });

  describe('getPreset', () => {
    it('returns the correct preset for each name', () => {
      expect(getPreset('nextjs').name).toBe('nextjs');
      expect(getPreset('react').name).toBe('react');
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

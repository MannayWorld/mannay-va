import { createNextjsPreset } from './nextjs.js';
import { createReactPreset } from './react.js';
import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

const PRESET_FACTORIES: Record<string, () => Preset> = {
  nextjs: createNextjsPreset,
  react: createReactPreset,
  base: createBasePreset,
};

export function getPreset(name: string): Preset {
  const factory = PRESET_FACTORIES[name];
  if (!factory) {
    throw new Error(
      `Unknown preset: ${name}. Available: ${Object.keys(PRESET_FACTORIES).join(', ')}`
    );
  }
  return factory();
}

export function getAvailablePresets(): string[] {
  return Object.keys(PRESET_FACTORIES).filter((k) => k !== 'base');
}

export { type Preset, type RuleFile, type ScaffoldOptions } from './types.js';

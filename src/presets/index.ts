import { createNextjsPreset } from './nextjs.js';
import { createReactPreset } from './react.js';
import { createReactNativePreset } from './react-native.js';
import { createPythonPreset } from './python.js';
import { createRustPreset } from './rust.js';
import { createCsharpPreset } from './csharp.js';
import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

const PRESET_FACTORIES: Record<string, () => Preset> = {
  nextjs: createNextjsPreset,
  react: createReactPreset,
  'react-native': createReactNativePreset,
  python: createPythonPreset,
  rust: createRustPreset,
  csharp: createCsharpPreset,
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

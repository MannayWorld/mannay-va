import { describe, it, expect } from 'vitest';
import { generatePhaseContext } from '../../src/generators/phase-context.js';

describe('generatePhaseContext', () => {
  it('should output to .phase-context.json', () => {
    const file = generatePhaseContext();
    expect(file.path).toBe('.phase-context.json');
  });

  it('should contain valid JSON', () => {
    const file = generatePhaseContext();
    const parsed = JSON.parse(file.content);
    expect(parsed).toBeDefined();
  });

  it('should contain expected keys', () => {
    const file = generatePhaseContext();
    const parsed = JSON.parse(file.content);
    expect(parsed).toHaveProperty('storyId', null);
    expect(parsed).toHaveProperty('completedPhases');
    expect(parsed).toHaveProperty('phaseOutputs');
    expect(parsed).toHaveProperty('current_phase', null);
    expect(parsed).toHaveProperty('context_for_next', '');
  });

  it('should start with empty completedPhases array', () => {
    const file = generatePhaseContext();
    const parsed = JSON.parse(file.content);
    expect(parsed.completedPhases).toEqual([]);
  });

  it('should start with empty phaseOutputs object', () => {
    const file = generatePhaseContext();
    const parsed = JSON.parse(file.content);
    expect(parsed.phaseOutputs).toEqual({});
  });
});

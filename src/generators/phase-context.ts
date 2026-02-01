import type { GeneratedFile } from '../presets/types.js';

export function generatePhaseContext(): GeneratedFile {
  const context = {
    storyId: null,
    completedPhases: [],
    phaseOutputs: {},
    current_phase: null,
    context_for_next: '',
  };

  return {
    path: '.phase-context.json',
    content: JSON.stringify(context, null, 2) + '\n',
  };
}

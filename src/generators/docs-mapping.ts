import type { ScaffoldOptions } from '../presets/types.js';

export type DocName =
  | 'nextjs-patterns'
  | 'bff-patterns'
  | 'zustand-state'
  | 'nestjs-architecture'
  | 'testcontainers'
  | 'drizzle-repository'
  | 'msw-mocking'
  | 'vitest-testing'
  | 'tanstack-query';

const ALWAYS_INCLUDE: DocName[] = ['msw-mocking', 'vitest-testing', 'tanstack-query'];

export function resolveSelectedDocs(options: ScaffoldOptions): DocName[] {
  const docs = new Set<DocName>(ALWAYS_INCLUDE);

  // Framework docs
  if (options.preset === 'nextjs') {
    docs.add('nextjs-patterns');
  } else if (options.preset === 'react') {
    docs.add('bff-patterns');
  }

  // State management
  if (options.stateManagement === 'zustand') {
    docs.add('zustand-state');
  }

  // Backend
  if (options.backend === 'nestjs') {
    docs.add('nestjs-architecture');
    docs.add('testcontainers');
  }
  // express: no doc yet

  // ORM
  if (options.orm === 'drizzle') {
    docs.add('drizzle-repository');
  }
  // prisma: no doc yet

  return [...docs].sort();
}

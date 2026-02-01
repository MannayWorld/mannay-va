import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createReactPreset(): Preset {
  return createBasePreset({
    name: 'react',
    displayName: 'React',
    language: 'typescript',
    packageManager: 'npm',
    commands: {
      dev: 'npm run dev',
      test: 'npm test',
      lint: 'npm run lint',
      typecheck: 'npx tsc --noEmit',
      build: 'npm run build',
    },
    architecture: [
      '/src/components — Reusable React components',
      '/src/pages — Page-level components / route views',
      '/src/hooks — Custom React hooks',
      '/src/services — API clients and external service integrations',
      '/src/lib — Utilities and shared logic',
      '/tests — Test files',
      '/docs — Documentation',
    ],
    codingStandards: [
      'Use React Router for navigation and route patterns',
      'Manage client-side state with context or lightweight state management',
      'Optimize bundle size — lazy load routes and heavy components',
      'Co-locate tests with components when possible',
    ],
    antiPatterns: [
      'NEVER mutate state directly — use setState or dispatch',
      'NEVER use useEffect for derived state — compute inline or useMemo',
      'ALWAYS use keys on list elements — never use array index as key for dynamic lists',
    ],
    testFramework: 'vitest',
    fileExtensions: ['.ts', '.tsx'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'frontend-patterns.md',
        paths: ['src/components/**/*.tsx', 'src/pages/**/*.tsx'],
        content: `---
paths:
  - src/components/**/*.tsx
  - src/pages/**/*.tsx
---
# Frontend Patterns

- Prefer functional components with hooks
- Use custom hooks to extract reusable logic
- Keep components focused — one responsibility per component
- Use React.lazy and Suspense for code splitting
- Prefer controlled components for forms
- Lift state only as high as needed`,
      },
    ],
    additionalClaude: `## React SPA Guidelines
- Use React Router v6+ patterns (useNavigate, useParams, Outlet)
- Prefer Vite as build tool — fast HMR and optimized builds
- Use environment variables via import.meta.env (Vite) or process.env (CRA)
- Implement error boundaries for graceful error handling`,
  });
}

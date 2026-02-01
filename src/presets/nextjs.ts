import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createNextjsPreset(): Preset {
  return createBasePreset({
    name: 'nextjs',
    displayName: 'Next.js',
    language: 'typescript',
    packageManager: 'pnpm',
    commands: {
      dev: 'pnpm dev',
      test: 'pnpm test',
      lint: 'pnpm lint',
      typecheck: 'pnpm typecheck',
      build: 'pnpm build',
    },
    architecture: [
      '/src/app — App Router pages and layouts',
      '/src/components — React components',
      '/src/lib — Utilities and shared logic',
      '/src/app/api — API routes',
      '/tests — Test files',
      '/docs — Documentation',
    ],
    codingStandards: [
      'Use Server Components by default, Client only when needed',
      'Prefer fetch with Next.js caching over third-party data fetching libraries',
      'Use App Router patterns (not Pages Router)',
    ],
    antiPatterns: [
      'NEVER use getServerSideProps — use App Router patterns',
      'NEVER import from next/router — use next/navigation',
      'NEVER use any — use proper types or unknown',
    ],
    securityRules: [
      'NEVER expose internal IDs in API responses — use UUIDs',
      'NEVER trust client input — validate everything server-side',
      'NEVER log sensitive data (passwords, tokens, PII)',
      'ALWAYS use parameterized queries — no string concatenation',
      'ALWAYS sanitize user input before rendering (XSS prevention)',
      'ALWAYS validate and sanitize route params in API routes',
    ],
    testFramework: 'vitest',
    fileExtensions: ['.ts', '.tsx'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'api-security.md',
        paths: ['src/app/api/**/*.ts', 'src/auth/**/*'],
        content: `---
paths:
  - src/app/api/**/*.ts
  - src/auth/**/*
---
# API Security Rules (ABSOLUTE)

- NEVER expose internal IDs in responses — use UUIDs
- NEVER trust client input — validate everything server-side
- NEVER log sensitive data (passwords, tokens, PII)
- ALWAYS use parameterized queries — no string concatenation
- ALWAYS sanitize user input before rendering (XSS prevention)
- ALWAYS validate and sanitize route params in API routes
- ALWAYS use proper HTTP status codes
- ALWAYS implement rate limiting on public endpoints`,
      },
      {
        filename: 'frontend-patterns.md',
        paths: ['src/components/**/*.tsx', 'src/app/**/*.tsx'],
        content: `---
paths:
  - src/components/**/*.tsx
  - src/app/**/*.tsx
---
# Frontend Patterns

- Use Server Components by default — add 'use client' only when needed
- Prefer composition over prop drilling — use React Context or server-side data
- Co-locate styles with components
- Use Suspense boundaries for async data loading
- Prefer Next.js Image component over <img>
- Use Next.js Link component for internal navigation
- Keep client-side state minimal — leverage server state`,
      },
    ],
    additionalClaude: `## Next.js Server/Client Component Guidelines
- Default to Server Components — they run on the server, reduce bundle size
- Add 'use client' directive ONLY for: event handlers, useState, useEffect, browser APIs
- Server Components CAN import Client Components, but NOT vice versa
- Use async Server Components for data fetching — no useEffect needed
- Pass server data to Client Components as props (serializable only)
- Use 'use server' for Server Actions (form handling, mutations)`,
  });
}

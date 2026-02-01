import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createPythonPreset(): Preset {
  return createBasePreset({
    name: 'python',
    displayName: 'Python',
    language: 'python',
    packageManager: 'pip',
    commands: {
      dev: 'uvicorn app.main:app --reload',
      test: 'pytest',
      lint: 'ruff check .',
      typecheck: 'mypy .',
      build: 'python -m build',
    },
    architecture: [
      '/src or /app — Main application package',
      '/tests — Test files',
      '/docs — Documentation',
      '/scripts — Utility scripts',
    ],
    codingStandards: [
      'PEP 8 compliance — use ruff for formatting and linting',
      'Use type hints on all function signatures',
      'Write docstrings on all public functions and classes',
      'Use pathlib instead of os.path for file operations',
      'Use virtual environments (venv or poetry) for dependency isolation',
    ],
    antiPatterns: [
      'NEVER use bare except — always catch specific exceptions',
      'NEVER use mutable default arguments (lists, dicts)',
      'ALWAYS use type hints on function parameters and return values',
      'ALWAYS use f-strings (not % or .format) for string formatting',
      'NEVER use wildcard imports (from module import *)',
    ],
    testFramework: 'pytest',
    fileExtensions: ['.py'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'api-security.md',
        paths: ['app/api/**/*.py', 'src/api/**/*.py'],
        content: `---
paths:
  - app/api/**/*.py
  - src/api/**/*.py
---
# API Security Rules (ABSOLUTE)

- NEVER expose internal IDs in responses — use UUIDs
- NEVER trust client input — validate with Pydantic models
- NEVER log sensitive data (passwords, tokens, PII)
- ALWAYS use parameterized queries — no string concatenation in SQL
- ALWAYS sanitize user input before processing
- ALWAYS use proper HTTP status codes
- ALWAYS implement rate limiting on public endpoints
- Use dependency injection for auth middleware`,
      },
    ],
    additionalClaude: `## Python Project Guidelines
- Use FastAPI or Flask for web APIs — prefer FastAPI for new projects
- Use Pydantic for data validation and serialization
- Use alembic for database migrations
- Prefer async/await for I/O-bound operations (FastAPI, httpx)
- Use pytest fixtures for test setup and teardown`,
  });
}

import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createRustPreset(): Preset {
  return createBasePreset({
    name: 'rust',
    displayName: 'Rust',
    language: 'rust',
    packageManager: 'cargo',
    commands: {
      dev: 'cargo run',
      test: 'cargo test',
      lint: 'cargo clippy',
      typecheck: undefined,
      build: 'cargo build --release',
    },
    architecture: [
      '/src/main.rs — Entry point for binary crate',
      '/src/lib.rs — Library root (public API)',
      '/src/modules/ — Feature modules',
      '/tests — Integration tests',
      '/benches — Benchmarks',
    ],
    codingStandards: [
      'Use Result<T, E> for fallible operations — propagate with ?',
      'Prefer &str over String in function parameters for flexibility',
      'Use clippy suggestions — run cargo clippy before every commit',
      'Document public items with /// doc comments',
      'Use thiserror for library errors, anyhow for application errors',
    ],
    antiPatterns: [
      'NEVER use unwrap() in production code — use ? or expect with message',
      'NEVER use unsafe without documenting why it is necessary',
      'ALWAYS handle all match arms — no catch-all _ unless justified',
      'ALWAYS use #[derive] for common traits (Debug, Clone, PartialEq)',
      'NEVER use String::from in hot loops — prefer &str or Cow<str>',
    ],
    testFramework: 'cargo test',
    fileExtensions: ['.rs'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'rust-patterns.md',
        paths: ['src/**/*.rs'],
        content: `---
paths:
  - src/**/*.rs
---
# Rust Patterns

- Use the builder pattern for complex struct construction
- Prefer iterators over manual loops (map, filter, collect)
- Use enums with data for state machines and variants
- Implement Display for user-facing types, Debug for all types
- Use #[cfg(test)] mod tests for unit tests within modules
- Prefer owned types in structs, borrowed types in function params`,
      },
    ],
    additionalClaude: `## Rust Development Guidelines
- The compiler is your best friend — read error messages carefully
- No separate typecheck step needed — the compiler handles type checking
- Use cargo fmt for consistent formatting
- Use cargo doc --open to preview documentation
- Prefer workspace layout (Cargo.toml with [workspace]) for multi-crate projects`,
  });
}

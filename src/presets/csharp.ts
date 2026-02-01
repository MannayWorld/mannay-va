import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createCsharpPreset(): Preset {
  return createBasePreset({
    name: 'csharp',
    displayName: 'C# / .NET',
    language: 'csharp',
    packageManager: 'dotnet',
    commands: {
      dev: 'dotnet run',
      test: 'dotnet test',
      lint: 'dotnet format',
      typecheck: undefined,
      build: 'dotnet build',
    },
    architecture: [
      '/src — Main project source code',
      '/tests — Test project (xUnit)',
      '/docs — Documentation',
    ],
    codingStandards: [
      'Use async/await for all I/O operations',
      'Use nullable reference types (enable in .csproj)',
      'Follow Microsoft naming conventions (PascalCase for public members)',
      'Use dependency injection for services and configuration',
      'Use record types for immutable data transfer objects',
    ],
    antiPatterns: [
      'NEVER use Task.Result or Task.Wait — use await instead',
      'NEVER catch Exception without rethrowing — catch specific exception types',
      'ALWAYS use using statements or declarations for IDisposable resources',
      'ALWAYS use record types for DTOs instead of mutable classes',
      'NEVER use public fields — use properties with getters/setters',
    ],
    testFramework: 'xunit',
    fileExtensions: ['.cs'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'dotnet-patterns.md',
        paths: ['src/**/*.cs'],
        content: `---
paths:
  - src/**/*.cs
---
# .NET Patterns

- Use IOptions<T> pattern for configuration
- Use ILogger<T> for structured logging
- Prefer minimal APIs for simple endpoints, controllers for complex ones
- Use FluentValidation or DataAnnotations for input validation
- Use Entity Framework Core with migrations for database access
- Implement IAsyncDisposable for async cleanup
- Use CancellationToken for cancellable operations`,
      },
    ],
    additionalClaude: `## C# / .NET Guidelines
- No separate typecheck step — the compiler handles type checking during build
- Use dotnet format for code style enforcement
- Use .NET 8+ features: primary constructors, collection expressions
- Prefer top-level statements for simple programs
- Use global usings in GlobalUsings.cs to reduce boilerplate`,
  });
}

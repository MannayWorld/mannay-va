import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

type Framework = 'nextjs' | 'react' | 'react-native' | 'python' | 'rust' | 'csharp' | 'unknown';

export async function detectFramework(dir: string): Promise<Framework> {
  // Check for Rust
  if (existsSync(join(dir, 'Cargo.toml'))) {
    return 'rust';
  }

  // Check for C#
  const files = readdirSync(dir);
  if (files.some((f) => f.endsWith('.csproj') || f.endsWith('.sln'))) {
    return 'csharp';
  }

  // Check for Python
  if (
    existsSync(join(dir, 'pyproject.toml')) ||
    existsSync(join(dir, 'requirements.txt')) ||
    existsSync(join(dir, 'setup.py'))
  ) {
    return 'python';
  }

  // Check for Node.js-based frameworks
  const pkgPath = join(dir, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };

      // Next.js takes priority over React
      if (allDeps['next']) return 'nextjs';

      // React Native takes priority over React
      if (allDeps['react-native']) return 'react-native';

      // Plain React (Vite or CRA)
      if (allDeps['react']) return 'react';
    } catch {
      // Invalid package.json
    }
  }

  return 'unknown';
}

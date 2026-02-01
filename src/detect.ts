import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

type Framework = 'nextjs' | 'react' | 'unknown';

export async function detectFramework(dir: string): Promise<Framework> {
  const pkgPath = join(dir, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };

      if (allDeps['next']) return 'nextjs';
      if (allDeps['react']) return 'react';
    } catch {
      // Invalid package.json
    }
  }

  return 'unknown';
}

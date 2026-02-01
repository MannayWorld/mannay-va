import { createBasePreset } from './base.js';
import type { Preset } from './types.js';

export function createReactNativePreset(): Preset {
  return createBasePreset({
    name: 'react-native',
    displayName: 'React Native',
    language: 'typescript',
    packageManager: 'npm',
    commands: {
      dev: 'npm start',
      test: 'npm test',
      lint: 'npm run lint',
      typecheck: 'npx tsc --noEmit',
      build: 'npm run build',
    },
    architecture: [
      '/src/screens — Screen components (one per route)',
      '/src/components — Reusable UI components',
      '/src/navigation — Navigation configuration and navigators',
      '/src/services — API clients and external services',
      '/src/hooks — Custom React hooks',
      '/tests — Test files',
      '/docs — Documentation',
    ],
    codingStandards: [
      'Use Platform.select or .ios.ts/.android.ts for platform-specific code',
      'Follow React Navigation patterns for Navigation configuration',
      'Use native module bridges only when absolutely necessary',
      'Optimize list rendering with FlatList and proper keyExtractor',
    ],
    antiPatterns: [
      'NEVER use inline styles for performance-critical lists',
      'ALWAYS use FlatList for lists (not ScrollView with map)',
      'NEVER use synchronous native calls that block the JS thread',
      'ALWAYS test on both iOS and Android before shipping',
    ],
    testFramework: 'jest',
    fileExtensions: ['.ts', '.tsx'],
    sourceDir: 'src',
    rulesFiles: [
      {
        filename: 'mobile-patterns.md',
        paths: ['src/screens/**/*.tsx', 'src/components/**/*.tsx'],
        content: `---
paths:
  - src/screens/**/*.tsx
  - src/components/**/*.tsx
---
# Mobile Patterns

- Use StyleSheet.create for all styles (better performance than inline)
- Use React Navigation for routing — avoid manual navigation state
- Prefer Animated API or Reanimated for smooth animations
- Handle keyboard avoidance properly (KeyboardAvoidingView)
- Use SafeAreaView for notch/island-safe layouts
- Test on physical devices, not just simulators`,
      },
    ],
    additionalClaude: `## React Native Guidelines
- Expo managed workflow recommended for most projects (expo start)
- Use EAS Build for production builds (eas build)
- Platform-specific files: Component.ios.tsx / Component.android.tsx
- Always handle deep linking configuration in navigation
- Test performance with Flipper or React Native DevTools`,
  });
}

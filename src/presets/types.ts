export interface Preset {
  name: string;
  displayName: string;
  language: 'typescript' | 'javascript' | 'python' | 'rust' | 'csharp';
  packageManager: string;
  commands: {
    dev: string;
    test: string;
    lint: string;
    typecheck?: string;
    build: string;
  };
  architecture: string[];
  codingStandards: string[];
  antiPatterns: string[];
  securityRules?: string[];
  docIndex?: string;
  testFramework: string;
  fileExtensions: string[];
  sourceDir: string;
  rulesFiles: RuleFile[];
  additionalClaude: string;
}

export interface RuleFile {
  filename: string;
  paths: string[];
  content: string;
}

export interface ScaffoldOptions {
  preset: string;
  projectName: string;
  targetDir: string;
  includeCompound: boolean;
  includeLaunchd: boolean;
  includeHooks: boolean;
  includeScripts: boolean;
  dryRun: boolean;
  force: boolean;
}

export interface GeneratedFile {
  path: string;
  content: string;
  executable?: boolean;
}

export interface ScaffoldResult {
  files: GeneratedFile[];
  directories: string[];
  warnings: string[];
}

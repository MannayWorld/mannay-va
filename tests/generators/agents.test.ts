import { describe, it, expect } from 'vitest';
import { generateAgents } from '../../src/generators/agents.js';

const ALL_DOCS = [
  'bff-patterns', 'drizzle-repository', 'msw-mocking', 'nestjs-architecture',
  'nextjs-patterns', 'tanstack-query', 'testcontainers', 'vitest-testing', 'zustand-state',
];

describe('generateAgents', () => {
  const files = generateAgents(ALL_DOCS);

  it('should return 7 agent files', () => {
    expect(files).toHaveLength(7);
  });

  it('should place all files in .claude/agents/', () => {
    for (const file of files) {
      expect(file.path).toMatch(/^\.claude\/agents\//);
    }
  });

  it('should include frontend phases 1-3', () => {
    const frontendFiles = files.filter((f) => f.path.includes('frontend-phase'));
    expect(frontendFiles).toHaveLength(3);
  });

  it('should include backend phases 4-6', () => {
    const backendFiles = files.filter((f) => f.path.includes('backend-phase'));
    expect(backendFiles).toHaveLength(3);
  });

  it('should include integration phase 7', () => {
    const integrationFiles = files.filter((f) => f.path.includes('integration-phase'));
    expect(integrationFiles).toHaveLength(1);
  });

  describe('Phase 1 - Presentational UI Agent', () => {
    const phase1 = files.find((f) => f.path === '.claude/agents/frontend-phase-1.md')!;

    it('should have the correct title', () => {
      expect(phase1.content).toContain('# Phase 1 Agent: Presentational UI');
    });

    it('should reference the Presentational UI Agent role', () => {
      expect(phase1.content).toContain('You are the **Presentational UI Agent**');
    });

    it('should reference docs in .claude-docs/', () => {
      expect(phase1.content).toContain('.claude-docs/');
    });

    it('should include Quality Rules section with no-import rules', () => {
      expect(phase1.content).toContain('## Quality Rules');
      expect(phase1.content).toContain('**No imports from:** `@tanstack/react-query`');
      expect(phase1.content).toContain('**No `useState`**');
      expect(phase1.content).toContain('**No `useEffect`**');
    });

    it('should include the 80 lines rule', () => {
      expect(phase1.content).toContain('Keep every component file under **80 lines**');
    });

    it('should include Phase Context Output section', () => {
      expect(phase1.content).toContain('## Phase Context Output');
      expect(phase1.content).toContain('.phase-context.json');
    });
  });

  describe('Phase 2 - API Client & Mocks Agent', () => {
    const phase2 = files.find((f) => f.path === '.claude/agents/frontend-phase-2.md')!;

    it('should have the correct title', () => {
      expect(phase2.content).toContain('# Phase 2 Agent: API Client & Mocks');
    });

    it('should reference the API Client & Mocks Agent role', () => {
      expect(phase2.content).toContain('You are the **API Client & Mocks Agent**');
    });

    it('should reference docs in .claude-docs/', () => {
      expect(phase2.content).toContain('.claude-docs/');
    });

    it('should include MSW handler examples', () => {
      expect(phase2.content).toContain('resourceHandlers');
      expect(phase2.content).toContain('HttpResponse.json');
    });

    it('should reference shared types in libs/shared/', () => {
      expect(phase2.content).toContain('libs/shared/src/types/');
    });
  });

  describe('Phase 3 - Smart Components & State Agent', () => {
    const phase3 = files.find((f) => f.path === '.claude/agents/frontend-phase-3.md')!;

    it('should have the correct title', () => {
      expect(phase3.content).toContain('# Phase 3 Agent: Smart Components & State');
    });

    it('should reference the Smart Components Agent role', () => {
      expect(phase3.content).toContain('You are the **Smart Components Agent**');
    });

    it('should reference docs containing Zustand', () => {
      expect(phase3.content).toContain('.claude-docs/');
      expect(phase3.content).toContain('Zustand stores');
    });

    it('should include the rule about Zustand for client state only', () => {
      expect(phase3.content).toContain('**Zustand for client state only:**');
    });

    it('should include integration test example with MSW and QueryClientProvider', () => {
      expect(phase3.content).toContain('setupServer');
      expect(phase3.content).toContain('QueryClientProvider');
    });
  });

  describe('Phase 4 - Repository Layer Agent', () => {
    const phase4 = files.find((f) => f.path === '.claude/agents/backend-phase-4.md')!;

    it('should have the correct title', () => {
      expect(phase4.content).toContain('# Phase 4 Agent: Repository Layer (TDD)');
    });

    it('should reference the Repository Layer Agent role', () => {
      expect(phase4.content).toContain('You are the **Repository Layer Agent**');
    });

    it('should reference Testcontainers for PostgreSQL', () => {
      expect(phase4.content).toContain('Testcontainers');
      expect(phase4.content).toContain('PostgreSqlContainer');
      expect(phase4.content).toContain('StartedPostgreSqlContainer');
    });

    it('should reference Drizzle ORM', () => {
      expect(phase4.content).toContain('.claude-docs/');
      expect(phase4.content).toContain('drizzle-orm');
    });

    it('should enforce TDD - tests first', () => {
      expect(phase4.content).toContain('**TDD is mandatory:**');
      expect(phase4.content).toContain('**Write repository tests FIRST**');
    });

    it('should include the clean test setup rule', () => {
      expect(phase4.content).toContain('**Clean test setup:** Each test gets a clean database state');
    });
  });

  describe('Phase 5 - Service Layer Agent', () => {
    const phase5 = files.find((f) => f.path === '.claude/agents/backend-phase-5.md')!;

    it('should have the correct title', () => {
      expect(phase5.content).toContain('# Phase 5 Agent: Service Layer (TDD)');
    });

    it('should reference the Service Layer Agent role', () => {
      expect(phase5.content).toContain('You are the **Service Layer Agent**');
    });

    it('should enforce mocked repositories in tests', () => {
      expect(phase5.content).toContain('**Mock repositories in tests:**');
      expect(phase5.content).toContain('createMockRepository');
    });

    it('should reference NestJS Injectable decorator', () => {
      expect(phase5.content).toContain('**NestJS Injectable:**');
      expect(phase5.content).toContain('@Injectable()');
    });

    it('should include type transformation guidance', () => {
      expect(phase5.content).toContain('**Type transformation:** Services convert domain types');
      expect(phase5.content).toContain('toResponse');
    });

    it('should enforce no HTTP concerns in services', () => {
      expect(phase5.content).toContain("**No HTTP concerns:** Services don't know about requests, responses, status codes, or headers");
    });
  });

  describe('Phase 6 - Controller Layer Agent', () => {
    const phase6 = files.find((f) => f.path === '.claude/agents/backend-phase-6.md')!;

    it('should have the correct title', () => {
      expect(phase6.content).toContain('# Phase 6 Agent: Controller Layer (TDD)');
    });

    it('should reference the Controller Layer Agent role', () => {
      expect(phase6.content).toContain('You are the **Controller Layer Agent**');
    });

    it('should reference Supertest for E2E tests', () => {
      expect(phase6.content).toContain('Supertest');
      expect(phase6.content).toContain("import request from 'supertest'");
    });

    it('should include NestJS decorator guidance', () => {
      expect(phase6.content).toContain('`@Controller`');
      expect(phase6.content).toContain('`@Get`');
      expect(phase6.content).toContain('`@Post`');
    });

    it('should include proper status code rules', () => {
      expect(phase6.content).toContain('200 for success, 201 for creation, 404 for not found, 400 for validation errors');
    });

    it('should include NestJS Module example', () => {
      expect(phase6.content).toContain('@Module({');
      expect(phase6.content).toContain('controllers:');
      expect(phase6.content).toContain('providers:');
      expect(phase6.content).toContain('exports:');
    });
  });

  describe('Phase 7 - Integration Agent', () => {
    const phase7 = files.find((f) => f.path === '.claude/agents/integration-phase-7.md')!;

    it('should have the correct title', () => {
      expect(phase7.content).toContain('# Phase 7 Agent: Integration');
    });

    it('should reference the Integration Agent role', () => {
      expect(phase7.content).toContain('You are the **Integration Agent**');
    });

    it('should include MSW production leak prevention rule', () => {
      expect(phase7.content).toContain("**MSW mocks must not leak into production:**");
      expect(phase7.content).toContain("process.env.NODE_ENV === 'test'");
    });

    it('should include the apiClient configuration example', () => {
      expect(phase7.content).toContain('NEXT_PUBLIC_API_URL');
      expect(phase7.content).toContain('apiClient');
      expect(phase7.content).toContain('http://localhost:3001');
    });

    it('should include Common Integration Issues table', () => {
      expect(phase7.content).toContain('## Common Integration Issues');
      expect(phase7.content).toContain('Type mismatch');
      expect(phase7.content).toContain('Missing CORS');
      expect(phase7.content).toContain('Port conflict');
    });

    it('should include the no new features rule', () => {
      expect(phase7.content).toContain('**No new features:** This phase fixes integration issues only');
    });

    it('should include Integration Verification Checklist', () => {
      expect(phase7.content).toContain('### Integration Verification Checklist');
      expect(phase7.content).toContain('Request shape matches backend DTO');
      expect(phase7.content).toContain('Data persists after page refresh');
    });
  });

  describe('phase context awareness', () => {
    it('should include Phase Context Input section in all agents', () => {
      for (const file of files) {
        expect(file.content).toContain('## Phase Context Input');
      }
    });

    it('should include recovery.failed_step reference in all agents', () => {
      for (const file of files) {
        expect(file.content).toContain('recovery.failed_step');
      }
    });
  });

  describe('dynamic docs', () => {
    it('should include all selected docs in each agent', () => {
      const minimalDocs = ['msw-mocking', 'vitest-testing'];
      const minimalFiles = generateAgents(minimalDocs);
      for (const file of minimalFiles) {
        expect(file.content).toContain('.claude-docs/msw-mocking.md');
        expect(file.content).toContain('.claude-docs/vitest-testing.md');
      }
    });

    it('should not include unselected docs', () => {
      const minimalDocs = ['msw-mocking', 'vitest-testing'];
      const minimalFiles = generateAgents(minimalDocs);
      for (const file of minimalFiles) {
        expect(file.content).not.toContain('.claude-docs/nextjs-patterns.md');
        expect(file.content).not.toContain('.claude-docs/nestjs-architecture.md');
      }
    });
  });
});

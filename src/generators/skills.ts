import type { GeneratedFile } from '../presets/types.js';

// Mapping: which skills apply to which presets
// nextjs gets all 9 (this is the lgui30 full-stack setup)
// react gets frontend-relevant subset
// react-native gets minimal JS subset
// python, rust, csharp get none for now (framework-specific skills TBD)
const PRESET_SKILLS: Record<string, string[]> = {
  nextjs: [
    'bff-patterns', 'drizzle-repository', 'msw-mocking', 'nestjs-architecture',
    'nextjs-patterns', 'tanstack-query', 'testcontainers', 'vitest-testing', 'zustand-state',
  ],
  react: [
    'bff-patterns', 'msw-mocking', 'tanstack-query', 'vitest-testing', 'zustand-state',
  ],
  'react-native': [
    'msw-mocking', 'vitest-testing', 'zustand-state',
  ],
  python: [],
  rust: [],
  csharp: [],
  base: [],
};

function getSkillName(path: string): string {
  return path.replace('.claude/skills/', '').replace('.md', '');
}

export function generateSkills(presetName: string = 'nextjs'): GeneratedFile[] {
  const allowedSkills = PRESET_SKILLS[presetName] ?? PRESET_SKILLS['base'] ?? [];

  const allSkills: GeneratedFile[] = [
    {
      path: '.claude/skills/bff-patterns.md',
      content: `# Skill: Backend-for-Frontend (BFF) Patterns

## Overview

The BFF pattern means the backend API is designed specifically for the frontend's needs. We use shared TypeScript types between frontend and backend to enforce the API contract. This skill covers response structures, error formats, pagination, and how the shared types library bridges both sides.

## Shared Types Library

\`\`\`
libs/shared/src/
\u251C\u2500\u2500 types/
\u2502   \u251C\u2500\u2500 {resource}.ts         # Per-resource types
\u2502   \u2514\u2500\u2500 common.ts             # Shared patterns (pagination, errors)
\u2514\u2500\u2500 index.ts                  # Barrel export
\`\`\`

### Common Types

\`\`\`tsx
// libs/shared/src/types/common.ts

/** Standard list response with pagination metadata */
export interface ListResponse<T> {
  data: T[];
  total: number;
  page?: number;
  pageSize?: number;
}

/** Standard error response */
export interface ErrorResponse {
  message: string;
  statusCode: number;
  error?: string;         // Error type (e.g., "Not Found")
  details?: string[];     // Validation error details
}

/** Standard timestamps on all resources */
export interface Timestamps {
  createdAt: string;      // ISO 8601 format
  updatedAt: string;      // ISO 8601 format
}
\`\`\`

### Resource Types

\`\`\`tsx
// libs/shared/src/types/task.ts
import type { Timestamps, ListResponse } from './common';

/** API response for a single task */
export interface Task extends Timestamps {
  id: string;
  title: string;
  description?: string;
  status: 'active' | 'completed';
}

/** Request body to create a task */
export interface CreateTaskRequest {
  title: string;
  description?: string;
}

/** Request body to update a task */
export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'active' | 'completed';
}

/** API response for task list */
export type TaskListResponse = ListResponse<Task>;
\`\`\`

## Response Contract Rules

### Timestamps Are Strings

The API returns ISO 8601 strings, not Date objects. Dates get serialized to strings in JSON anyway \u2014 making it explicit prevents confusion.

\`\`\`tsx
// Backend service converts Date \u2192 string
private toResponse(entity: TaskEntity): Task {
  return {
    id: entity.id,
    title: entity.title,
    status: entity.status,
    createdAt: entity.createdAt.toISOString(),  // Date \u2192 string
    updatedAt: entity.updatedAt.toISOString(),
  };
}
\`\`\`

### IDs Are Strings

Even if the database uses UUIDs or integers internally, the API always returns \`id: string\`. This keeps the frontend decoupled from database implementation.

### Null vs Undefined

- **API responses** use \`undefined\` (omit the field) for optional missing values
- **Request bodies** use \`undefined\` for "don't change this field"
- Never send \`null\` in requests or responses unless it means "explicitly clear this value"

## Error Format

All errors follow the NestJS exception format:

\`\`\`json
{
  "statusCode": 404,
  "message": "Task with id abc not found",
  "error": "Not Found"
}
\`\`\`

For validation errors:

\`\`\`json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [
    "title must not be empty",
    "title must be shorter than 200 characters"
  ]
}
\`\`\`

### Frontend Error Handling

\`\`\`tsx
export function useCreateTask() {
  return useMutation({
    mutationFn: async (data: CreateTaskRequest) => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error: ErrorResponse = await res.json();
        throw new Error(error.message);
      }
      return res.json() as Promise<Task>;
    },
  });
}

// In component:
const { mutate, error } = useCreateTask();
// error.message contains the backend's error message
\`\`\`

## Pagination

### Request

Pagination is passed as query parameters:

\`\`\`
GET /api/tasks?page=1&pageSize=20&sort=createdAt&order=desc
\`\`\`

### Response

\`\`\`tsx
// Always return total count with paginated results
{
  "data": [...],
  "total": 142,
  "page": 1,
  "pageSize": 20
}
\`\`\`

### Frontend Hook

\`\`\`tsx
export function useGetTasks(params?: { page?: number; pageSize?: number }) {
  return useQuery({
    queryKey: taskKeys.list(params ?? {}),
    queryFn: async (): Promise<TaskListResponse> => {
      const searchParams = new URLSearchParams();
      if (params?.page) searchParams.set('page', String(params.page));
      if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize));

      const res = await fetch(\`/api/tasks?\${searchParams}\`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      return res.json();
    },
  });
}
\`\`\`

### Backend Controller

\`\`\`tsx
@Get()
async findAll(
  @Query('page') page?: string,
  @Query('pageSize') pageSize?: string,
): Promise<TaskListResponse> {
  const pageNum = page ? parseInt(page, 10) : 1;
  const size = pageSize ? parseInt(pageSize, 10) : 20;
  return this.taskService.findAll({ page: pageNum, pageSize: size });
}
\`\`\`

## API Versioning

For this starter, we keep it simple \u2014 no URL versioning. If needed later, prefix routes:

\`\`\`tsx
@Controller('api/v1/tasks')  // versioned
@Controller('api/tasks')      // current (default)
\`\`\`

## Type Sharing Workflow

1. **Define types in \`libs/shared/\`** \u2014 Single source of truth
2. **Backend imports for response types** \u2014 Services return \`Task\`, controllers return \`TaskListResponse\`
3. **Frontend imports for hook types** \u2014 \`useQuery<TaskListResponse>\`, \`useMutation<Task, CreateTaskRequest>\`
4. **MSW imports for mock data** \u2014 Handlers return data typed as \`Task\`

\`\`\`
libs/shared/src/types/task.ts
    \u2193 imported by
apps/api/.../task.service.ts    (toResponse returns Task)
apps/web/.../api/task.ts        (hooks typed with Task)
apps/web/.../mocks/handlers/    (mock data typed as Task)
\`\`\`

## Common Pitfalls

1. **Different types on frontend and backend** \u2014 Never define response types separately. Always import from \`libs/shared/\`.

2. **Returning Date objects** \u2014 JSON serializes Date to string anyway. Be explicit: the API contract uses ISO strings, not Dates.

3. **Inconsistent error format** \u2014 Use NestJS's built-in exception classes. They automatically produce the standard error response format.

4. **Missing total count** \u2014 List endpoints must always return \`total\` for pagination UI to work.

5. **camelCase vs snake_case** \u2014 The API uses camelCase everywhere (TypeScript convention). If the database uses snake_case, transform in the repository or schema.

6. **Not validating request bodies** \u2014 Always use DTOs with class-validator on the backend. Never trust frontend input.
`,
    },
    {
      path: '.claude/skills/drizzle-repository.md',
      content: `# Skill: Drizzle ORM & Repository Pattern

## Overview

Drizzle ORM is the type-safe SQL toolkit for our backend. We wrap Drizzle operations in repository classes to encapsulate data access. Each feature module has its own schema definition and repository.

## File Structure

\`\`\`
apps/api/src/
\u251C\u2500\u2500 drizzle/
\u2502   \u251C\u2500\u2500 drizzle.config.ts        # Drizzle Kit config
\u2502   \u2514\u2500\u2500 migrations/              # Generated migration files
\u2514\u2500\u2500 modules/{feature}/
    \u251C\u2500\u2500 {feature}.schema.ts      # Table definition
    \u251C\u2500\u2500 {feature}.repository.ts  # Data access class
    \u2514\u2500\u2500 domain/{entity}.ts       # Domain type
\`\`\`

## Schema Definition

Define tables using Drizzle's schema builder:

\`\`\`tsx
// modules/task/task.schema.ts
import { pgTable, uuid, varchar, timestamp, pgEnum } from 'drizzle-orm/pg-core';

export const taskStatusEnum = pgEnum('task_status', ['active', 'completed']);

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 200 }).notNull(),
  description: varchar('description', { length: 2000 }),
  status: taskStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Infer TypeScript types from schema
export type TaskRecord = typeof tasks.$inferSelect;
export type NewTaskRecord = typeof tasks.$inferInsert;
\`\`\`

## Relations

Define relations between tables:

\`\`\`tsx
import { relations } from 'drizzle-orm';
import { tasks } from './task.schema';
import { comments } from '../comment/comment.schema';

export const taskRelations = relations(tasks, ({ many }) => ({
  comments: many(comments),
}));

export const commentRelations = relations(comments, ({ one }) => ({
  task: one(tasks, {
    fields: [comments.taskId],
    references: [tasks.id],
  }),
}));
\`\`\`

## Repository Pattern

Repositories encapsulate all database queries for a resource:

\`\`\`tsx
// modules/task/task.repository.ts
import { Injectable, Inject } from '@nestjs/common';
import { eq, desc, and, ilike } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { tasks, type TaskRecord, type NewTaskRecord } from './task.schema';

@Injectable()
export class TaskRepository {
  constructor(@Inject('DATABASE') private db: NodePgDatabase) {}

  async create(input: NewTaskRecord): Promise<TaskRecord> {
    const [result] = await this.db
      .insert(tasks)
      .values(input)
      .returning();
    return result;
  }

  async findById(id: string): Promise<TaskRecord | null> {
    const [result] = await this.db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id));
    return result ?? null;
  }

  async findAll(): Promise<TaskRecord[]> {
    return this.db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.createdAt));
  }

  async findByStatus(status: string): Promise<TaskRecord[]> {
    return this.db
      .select()
      .from(tasks)
      .where(eq(tasks.status, status))
      .orderBy(desc(tasks.createdAt));
  }

  async update(id: string, input: Partial<NewTaskRecord>): Promise<TaskRecord | null> {
    const [result] = await this.db
      .update(tasks)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return result ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning({ id: tasks.id });
    return result.length > 0;
  }

  async search(query: string): Promise<TaskRecord[]> {
    return this.db
      .select()
      .from(tasks)
      .where(ilike(tasks.title, \`%\${query}%\`))
      .orderBy(desc(tasks.createdAt));
  }
}
\`\`\`

## Transactions

Use Drizzle transactions for multi-step operations:

\`\`\`tsx
async createWithComments(taskInput: NewTaskRecord, comments: string[]): Promise<TaskRecord> {
  return this.db.transaction(async (tx) => {
    const [task] = await tx.insert(tasks).values(taskInput).returning();

    if (comments.length > 0) {
      await tx.insert(commentsTable).values(
        comments.map((text) => ({ taskId: task.id, text }))
      );
    }

    return task;
  });
}
\`\`\`

## Migrations

### Drizzle Kit Configuration

\`\`\`tsx
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/modules/*//*.schema.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
\`\`\`

### Generate and Run Migrations

\`\`\`bash
# Generate migration from schema changes
npx drizzle-kit generate

# Push schema directly (development only)
npx drizzle-kit push

# Apply migrations
npx drizzle-kit migrate
\`\`\`

## Database Connection Setup

\`\`\`tsx
// Provide Drizzle DB instance via NestJS DI
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

@Module({
  providers: [
    {
      provide: 'DATABASE',
      useFactory: () => {
        const pool = new Pool({
          connectionString: process.env.DATABASE_URL,
        });
        return drizzle(pool);
      },
    },
  ],
  exports: ['DATABASE'],
})
export class DatabaseModule {}
\`\`\`

## Query Builder Patterns

\`\`\`tsx
// Conditional filters
async findWithFilters(filters: TaskFilters): Promise<TaskRecord[]> {
  const conditions = [];

  if (filters.status) {
    conditions.push(eq(tasks.status, filters.status));
  }
  if (filters.search) {
    conditions.push(ilike(tasks.title, \`%\${filters.search}%\`));
  }

  return this.db
    .select()
    .from(tasks)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tasks.createdAt))
    .limit(filters.limit ?? 50)
    .offset(filters.offset ?? 0);
}

// Joins
async findWithComments(id: string) {
  return this.db.query.tasks.findFirst({
    where: eq(tasks.id, id),
    with: {
      comments: true,
    },
  });
}

// Aggregations
async countByStatus() {
  return this.db
    .select({
      status: tasks.status,
      count: sql<number>\`count(*)::int\`,
    })
    .from(tasks)
    .groupBy(tasks.status);
}
\`\`\`

## Common Pitfalls

1. **Raw Drizzle queries outside repositories** \u2014 All DB access goes through repositories. Services never import Drizzle operators directly.

2. **Forgetting \`.returning()\`** \u2014 Insert/update/delete don't return data by default. Chain \`.returning()\` to get the affected rows.

3. **Not handling null from \`findById\`** \u2014 Always return \`null\` (not \`undefined\`) for missing records. The service layer converts this to \`NotFoundException\`.

4. **Mocking Drizzle in tests** \u2014 Don't mock the ORM. Use Testcontainers for repository tests against a real PostgreSQL (see \`testcontainers\` skill).

5. **Schema drift** \u2014 Always generate migrations after schema changes. Don't push schema directly in production.

6. **Missing \`updatedAt\` on updates** \u2014 Drizzle doesn't auto-update timestamps. Always set \`updatedAt: new Date()\` in update operations.
`,
    },
    {
      path: '.claude/skills/msw-mocking.md',
      content: `# Skill: MSW (Mock Service Worker) Patterns

## Overview

MSW intercepts network requests at the service worker level (browser) or using node interceptors (tests). We use it to mock API responses during frontend development (Phases 1\u20133) before the real backend exists, and in tests to control API behavior.

## File Structure

\`\`\`
apps/web/src/mocks/
\u251C\u2500\u2500 browser.ts                  # Browser service worker setup
\u251C\u2500\u2500 node.ts                     # Node.js server setup (for tests)
\u251C\u2500\u2500 handlers.ts                 # Aggregates all handlers
\u2514\u2500\u2500 handlers/
    \u251C\u2500\u2500 {resource}.ts           # Handlers per resource
    \u2514\u2500\u2500 {resource}.data.ts      # Mock data (optional, for complex data)
\`\`\`

## Handler Setup

### Per-Resource Handlers

\`\`\`tsx
// mocks/handlers/task.ts
import { http, HttpResponse, delay } from 'msw';
import type { Task, CreateTaskRequest, TaskListResponse } from '@shared/types/task';

// Mock data
const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Set up project',
    status: 'completed',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Build UI components',
    status: 'active',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
  },
];

export const taskHandlers = [
  // GET /api/tasks \u2014 list all tasks
  http.get('/api/tasks', async () => {
    await delay(150); // Simulate network latency
    return HttpResponse.json<TaskListResponse>({
      data: mockTasks,
      total: mockTasks.length,
    });
  }),

  // GET /api/tasks/:id \u2014 get single task
  http.get('/api/tasks/:id', async ({ params }) => {
    await delay(100);
    const task = mockTasks.find((t) => t.id === params.id);
    if (!task) {
      return HttpResponse.json(
        { message: \`Task \${params.id} not found\` },
        { status: 404 }
      );
    }
    return HttpResponse.json(task);
  }),

  // POST /api/tasks \u2014 create task
  http.post('/api/tasks', async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as CreateTaskRequest;
    const newTask: Task = {
      id: crypto.randomUUID(),
      ...body,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockTasks.push(newTask);
    return HttpResponse.json(newTask, { status: 201 });
  }),

  // DELETE /api/tasks/:id \u2014 delete task
  http.delete('/api/tasks/:id', async ({ params }) => {
    await delay(100);
    const index = mockTasks.findIndex((t) => t.id === params.id);
    if (index === -1) {
      return HttpResponse.json(
        { message: \`Task \${params.id} not found\` },
        { status: 404 }
      );
    }
    mockTasks.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
\`\`\`

### Aggregate Handlers

\`\`\`tsx
// mocks/handlers.ts
import { taskHandlers } from './handlers/task';
// import other resource handlers...

export const handlers = [
  ...taskHandlers,
  // ...otherHandlers,
];
\`\`\`

## Browser Setup (Development)

\`\`\`tsx
// mocks/browser.ts
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
\`\`\`

Initialize conditionally in the app:

\`\`\`tsx
// app/layout.tsx or a Providers component
async function initMocks() {
  if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_USE_MOCKS === 'true') {
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
}
\`\`\`

## Node Setup (Tests)

\`\`\`tsx
// mocks/node.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
\`\`\`

Use in test setup:

\`\`\`tsx
// vitest.setup.ts or per-test
import { server } from '@/mocks/node';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
\`\`\`

## Dynamic Test Overrides

Override handlers per test for specific scenarios:

\`\`\`tsx
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/node';

it('shows error state when API fails', async () => {
  // Override the default handler for this test only
  server.use(
    http.get('/api/tasks', () => {
      return HttpResponse.json(
        { message: 'Internal Server Error' },
        { status: 500 }
      );
    })
  );

  render(<TasksPage />);
  await waitFor(() => {
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
  });
});

it('shows empty state when no tasks exist', async () => {
  server.use(
    http.get('/api/tasks', () => {
      return HttpResponse.json({ data: [], total: 0 });
    })
  );

  render(<TasksPage />);
  await waitFor(() => {
    expect(screen.getByText(/no tasks/i)).toBeInTheDocument();
  });
});

it('shows loading state', async () => {
  server.use(
    http.get('/api/tasks', async () => {
      await delay('infinite'); // Never resolves
      return HttpResponse.json({ data: [] });
    })
  );

  render(<TasksPage />);
  expect(screen.getByRole('status')).toBeInTheDocument();
});
\`\`\`

## Request Matching

\`\`\`tsx
// Exact path
http.get('/api/tasks', handler)

// Path parameters
http.get('/api/tasks/:id', ({ params }) => {
  const { id } = params; // string
})

// Query parameters
http.get('/api/tasks', ({ request }) => {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const filtered = mockTasks.filter(t => !status || t.status === status);
  return HttpResponse.json({ data: filtered, total: filtered.length });
})

// Request body
http.post('/api/tasks', async ({ request }) => {
  const body = await request.json();
})

// Request headers
http.get('/api/tasks', ({ request }) => {
  const auth = request.headers.get('Authorization');
  if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
})
\`\`\`

## Common Pitfalls

1. **Mutating shared mock data** \u2014 If handlers mutate a shared array, tests affect each other. Use \`server.resetHandlers()\` in \`afterEach\` and consider fresh data per test.

2. **Forgetting \`onUnhandledRequest\`** \u2014 Set to \`'error'\` in tests to catch unhandled requests. Set to \`'bypass'\` in browser development to allow unrelated requests through.

3. **Not using \`delay()\`** \u2014 Without delay, loading states flash too fast to test. Add realistic delays in development handlers, but keep them short in tests.

4. **Wrong import path** \u2014 Use \`msw/browser\` for browser, \`msw/node\` for tests. Mixing them causes runtime errors.

5. **Handler order matters** \u2014 MSW matches the first handler that matches the request. More specific handlers should be added later (via \`server.use()\`) to override defaults.

6. **Missing typed responses** \u2014 Use \`HttpResponse.json<Type>(data)\` to type-check mock responses match the expected API contract.
`,
    },
    {
      path: '.claude/skills/nestjs-architecture.md',
      content: `# Skill: NestJS Clean Architecture

## Overview

NestJS is the backend framework. We follow a modular, clean architecture: each feature is a self-contained module with controller \u2192 service \u2192 repository layers. Dependency injection wires everything together.

## File Structure

\`\`\`
apps/api/src/
\u251C\u2500\u2500 main.ts                             # Bootstrap
\u251C\u2500\u2500 app.module.ts                       # Root module
\u2514\u2500\u2500 modules/
    \u2514\u2500\u2500 {feature}/
        \u251C\u2500\u2500 {feature}.module.ts         # Module definition
        \u251C\u2500\u2500 {feature}.controller.ts     # HTTP layer (thin)
        \u251C\u2500\u2500 {feature}.service.ts        # Business logic
        \u251C\u2500\u2500 {feature}.repository.ts     # Data access (Drizzle)
        \u251C\u2500\u2500 {feature}.schema.ts         # Drizzle table schema
        \u251C\u2500\u2500 domain/
        \u2502   \u2514\u2500\u2500 {entity}.ts             # Domain entity types
        \u251C\u2500\u2500 dto/
        \u2502   \u251C\u2500\u2500 create-{entity}.dto.ts  # Input validation
        \u2502   \u2514\u2500\u2500 update-{entity}.dto.ts
        \u251C\u2500\u2500 {feature}.service.spec.ts       # Unit tests
        \u251C\u2500\u2500 {feature}.repository.spec.ts    # Integration tests
        \u2514\u2500\u2500 {feature}.e2e.spec.ts           # E2E tests
\`\`\`

## Module Pattern

Every feature is encapsulated in a NestJS module:

\`\`\`tsx
import { Module } from '@nestjs/common';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { TaskRepository } from './task.repository';

@Module({
  controllers: [TaskController],
  providers: [TaskService, TaskRepository],
  exports: [TaskService], // Export service for other modules
})
export class TaskModule {}
\`\`\`

Register in the root module:

\`\`\`tsx
import { Module } from '@nestjs/common';
import { TaskModule } from './modules/task/task.module';

@Module({
  imports: [TaskModule],
})
export class AppModule {}
\`\`\`

## Controller Layer (Thin)

Controllers handle HTTP concerns only: parse input, call service, return response.

\`\`\`tsx
import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, HttpCode, HttpStatus,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('api/tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateTaskDto) {
    return this.taskService.create(dto);
  }

  @Get()
  findAll() {
    return this.taskService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.taskService.findById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.taskService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.taskService.remove(id);
  }
}
\`\`\`

## Service Layer (Business Logic)

Services contain all business rules, validation, and data transformation.

\`\`\`tsx
import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskRepository } from './task.repository';
import type { Task } from '@shared/types/task';

@Injectable()
export class TaskService {
  constructor(private readonly repository: TaskRepository) {}

  async create(input: CreateTaskDto): Promise<Task> {
    const entity = await this.repository.create({
      title: input.title,
      status: 'active',
    });
    return this.toResponse(entity);
  }

  async findById(id: string): Promise<Task> {
    const entity = await this.repository.findById(id);
    if (!entity) {
      throw new NotFoundException(\`Task with id \${id} not found\`);
    }
    return this.toResponse(entity);
  }

  async findAll(): Promise<{ data: Task[]; total: number }> {
    const entities = await this.repository.findAll();
    return {
      data: entities.map(this.toResponse),
      total: entities.length,
    };
  }

  private toResponse(entity: TaskEntity): Task {
    return {
      id: entity.id,
      title: entity.title,
      status: entity.status,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
\`\`\`

## DTO Validation

Use \`class-validator\` for input validation:

\`\`\`tsx
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsEnum } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  title?: string;

  @IsEnum(['active', 'completed'])
  @IsOptional()
  status?: 'active' | 'completed';
}
\`\`\`

Enable validation globally in \`main.ts\`:

\`\`\`tsx
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,          // Strip unknown properties
    forbidNonWhitelisted: true, // Throw on unknown properties
    transform: true,          // Auto-transform types
  }));
  app.enableCors();
  await app.listen(3001);
}
\`\`\`

## Exception Handling

NestJS exception filters convert thrown exceptions to HTTP responses:

\`\`\`
 NotFoundException      \u2192 404
BadRequestException    \u2192 400
ConflictException      \u2192 409
ForbiddenException     \u2192 403
UnauthorizedException  \u2192 401
\`\`\`

Throw from services, not controllers:

\`\`\`tsx
// GOOD \u2014 service throws domain exception
throw new NotFoundException(\`Task \${id} not found\`);

// BAD \u2014 controller handles error logic
if (!task) {
  res.status(404).json({ message: 'Not found' });
}
\`\`\`

## Dependency Injection

NestJS DI is constructor-based. Providers are registered per module:

\`\`\`tsx
// Automatic injection via constructor
@Injectable()
export class TaskService {
  constructor(
    private readonly repository: TaskRepository,
    private readonly logger: LoggerService,  // Can inject other services
  ) {}
}
\`\`\`

For custom providers (e.g., Drizzle DB instance):

\`\`\`tsx
@Module({
  providers: [
    {
      provide: 'DATABASE',
      useFactory: () => {
        return drizzle(connectionString);
      },
    },
    TaskRepository,
  ],
})
export class TaskModule {}

// In repository:
@Injectable()
export class TaskRepository {
  constructor(@Inject('DATABASE') private db: NodePgDatabase) {}
}
\`\`\`

## Guards, Interceptors, Pipes

- **Guards** \u2014 Authentication/authorization checks (run before controller)
- **Interceptors** \u2014 Transform response, add logging, handle timeouts
- **Pipes** \u2014 Validate/transform input data

Apply them at different scopes:

\`\`\`tsx
// Method level
@UseGuards(AuthGuard)
@Get('protected')
getProtected() {}

// Controller level
@UseGuards(AuthGuard)
@Controller('api/admin')
export class AdminController {}

// Global level (main.ts)
app.useGlobalGuards(new AuthGuard());
\`\`\`

## Common Pitfalls

1. **Business logic in controllers** \u2014 Controllers should only parse input and return output. Move all logic to services.

2. **Forgetting to export services** \u2014 If module A needs module B's service, module B must \`exports: [ServiceB]\` and module A must \`imports: [ModuleB]\`.

3. **Not using ValidationPipe globally** \u2014 Without it, DTOs are just type annotations with no runtime validation.

4. **Circular dependencies** \u2014 If module A imports module B and B imports A, use \`forwardRef()\`. Better: redesign to avoid the cycle.

5. **Tight coupling to database** \u2014 Repositories abstract the database. Services should depend on repository interfaces, not Drizzle directly.

## Testing Notes

- **Controller E2E tests** \u2014 Use \`@nestjs/testing\` with Supertest to test the full HTTP stack
- **Service unit tests** \u2014 Mock repositories with \`vi.fn()\` (see \`vitest-testing\` skill)
- **Repository integration tests** \u2014 Use Testcontainers with real PostgreSQL (see \`testcontainers\` skill)
`,
    },
    {
      path: '.claude/skills/nextjs-patterns.md',
      content: `# Skill: Next.js App Router Patterns

## Overview

This skill covers Next.js 14+ with the App Router. All frontend code lives in \`apps/web/\` inside a Turborepo monorepo. We use the App Router exclusively \u2014 no Pages Router.

## File Structure Conventions

\`\`\`
apps/web/src/
\u251C\u2500\u2500 app/                          # App Router routes
\u2502   \u251C\u2500\u2500 layout.tsx                # Root layout (providers, global styles)
\u2502   \u251C\u2500\u2500 page.tsx                  # Home page
\u2502   \u251C\u2500\u2500 loading.tsx               # Root loading UI
\u2502   \u251C\u2500\u2500 error.tsx                 # Root error boundary
\u2502   \u251C\u2500\u2500 not-found.tsx             # 404 page
\u2502   \u2514\u2500\u2500 {feature}/
\u2502       \u251C\u2500\u2500 page.tsx              # Feature page (smart component)
\u2502       \u251C\u2500\u2500 layout.tsx            # Feature layout (optional)
\u2502       \u251C\u2500\u2500 loading.tsx           # Feature loading state
\u2502       \u2514\u2500\u2500 error.tsx             # Feature error boundary
\u251C\u2500\u2500 components/                   # Shared presentational components
\u2502   \u251C\u2500\u2500 {ComponentName}.tsx
\u2502   \u2514\u2500\u2500 __tests__/
\u2502       \u2514\u2500\u2500 {ComponentName}.test.tsx
\u251C\u2500\u2500 lib/                          # Utilities and API layer
\u2502   \u2514\u2500\u2500 api/                      # TanStack Query hooks
\u251C\u2500\u2500 stores/                       # Zustand stores
\u2514\u2500\u2500 mocks/                        # MSW handlers
    \u2514\u2500\u2500 handlers/
\`\`\`

## Server vs Client Components

### Default: Server Components

Files in \`app/\` are Server Components by default. They can:
- Fetch data directly (no hooks needed)
- Access backend resources
- Keep secrets server-side
- Reduce client JS bundle

### Client Components: \`'use client'\`

Add the directive when the component needs:
- Event handlers (\`onClick\`, \`onChange\`)
- React hooks (\`useState\`, \`useEffect\`, \`useQuery\`)
- Browser APIs (\`window\`, \`localStorage\`)
- Interactivity of any kind

\`\`\`tsx
'use client';

import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
\`\`\`

### Rule: Push \`'use client'\` as deep as possible

\`\`\`
// GOOD \u2014 only the interactive part is a Client Component
app/dashboard/page.tsx        (Server Component \u2014 fetches data)
  \u2514\u2500\u2500 components/DashboardStats.tsx  (Server Component \u2014 renders static)
  \u2514\u2500\u2500 components/FilterBar.tsx       (Client Component \u2014 has dropdowns)

// BAD \u2014 entire page is client-side
'use client'
app/dashboard/page.tsx        (Client Component \u2014 everything client-side)
\`\`\`

## Layouts

Layouts wrap pages and persist across navigation. They don't re-render when child routes change.

\`\`\`tsx
// app/layout.tsx \u2014 Root layout
import { Providers } from '@/components/Providers';
import '@/styles/globals.css';

export const metadata = {
  title: 'App Name',
  description: 'App description',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
\`\`\`

The \`<Providers>\` component is a Client Component that wraps \`QueryClientProvider\`, theme providers, etc.

\`\`\`tsx
// components/Providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60 * 1000 },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
\`\`\`

## Loading & Error States

Use file-based conventions for automatic loading/error handling:

\`\`\`tsx
// app/tasks/loading.tsx
export default function TasksLoading() {
  return <div className="animate-pulse">Loading tasks...</div>;
}

// app/tasks/error.tsx
'use client';

export default function TasksError({ error, reset }: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
\`\`\`

## Route Patterns

\`\`\`tsx
// Dynamic route: app/tasks/[id]/page.tsx
export default function TaskPage({ params }: { params: { id: string } }) {
  return <TaskDetail id={params.id} />;
}

// Route groups: app/(dashboard)/layout.tsx
// Groups routes under a shared layout without affecting the URL

// Parallel routes: app/@modal/page.tsx
// Render multiple pages simultaneously (modals, sidebars)
\`\`\`

## Image Optimization

\`\`\`tsx
import Image from 'next/image';

// Always use next/image for optimization
<Image
  src="/hero.png"
  alt="Hero image"
  width={800}
  height={400}
  priority  // for above-the-fold images
/>
\`\`\`

## Common Pitfalls

1. **Importing client code in server components** \u2014 If a component uses hooks, it must have \`'use client'\`. Import it into a Server Component, don't add the directive to the server component.

2. **Passing functions as props across the boundary** \u2014 You can't pass functions from Server to Client components. Pass serializable data, handle events in Client Components.

3. **Using \`useEffect\` for data fetching** \u2014 Use TanStack Query hooks instead. \`useEffect\` for fetching leads to waterfalls and missing cache.

4. **Forgetting loading/error files** \u2014 Every route group should have \`loading.tsx\` and \`error.tsx\` for a polished UX.

5. **Not using \`metadata\` export** \u2014 Every page should export metadata for SEO.

## Testing Notes

- Use \`@testing-library/react\` for component tests
- Test Client Components in isolation \u2014 they're just React components
- Server Components need different testing strategies (integration tests or E2E)
- MSW handles API mocking in tests \u2014 see \`msw-mocking\` skill
`,
    },
    {
      path: '.claude/skills/tanstack-query.md',
      content: `# Skill: TanStack Query Patterns

## Overview

TanStack Query (React Query) manages server state \u2014 data that lives on the backend and is fetched, cached, and synchronized. We use it for all API data fetching in the frontend. Client-only state (UI toggles, form inputs) goes in Zustand instead.

## File Structure

\`\`\`
apps/web/src/lib/api/
\u251C\u2500\u2500 client.ts                   # Base fetch wrapper
\u251C\u2500\u2500 {resource}.ts               # Query hooks per resource
\u2514\u2500\u2500 keys.ts                     # (optional) Centralized query keys
\`\`\`

## Query Key Conventions

Query keys must be deterministic and hierarchical. Use a factory pattern:

\`\`\`tsx
// Per-resource key factory
const taskKeys = {
  all:    ['tasks'] as const,
  lists:  () => [...taskKeys.all, 'list'] as const,
  list:   (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  details:() => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};
\`\`\`

This enables granular cache invalidation:
\`\`\`tsx
// Invalidate all task queries
queryClient.invalidateQueries({ queryKey: taskKeys.all });

// Invalidate only task lists (not details)
queryClient.invalidateQueries({ queryKey: taskKeys.lists() });

// Invalidate one specific task
queryClient.invalidateQueries({ queryKey: taskKeys.detail('task-1') });
\`\`\`

## Query Patterns

### Basic Query

\`\`\`tsx
import { useQuery } from '@tanstack/react-query';
import type { TaskListResponse } from '@shared/types/task';

export function useGetTasks() {
  return useQuery({
    queryKey: taskKeys.lists(),
    queryFn: async (): Promise<TaskListResponse> => {
      const res = await fetch('/api/tasks');
      if (!res.ok) throw new Error('Failed to fetch tasks');
      return res.json();
    },
  });
}
\`\`\`

### Query with Parameters

\`\`\`tsx
export function useGetTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: async (): Promise<Task> => {
      const res = await fetch(\`/api/tasks/\${id}\`);
      if (!res.ok) throw new Error('Failed to fetch task');
      return res.json();
    },
    enabled: !!id, // Don't run if id is falsy
  });
}
\`\`\`

### Dependent Queries

\`\`\`tsx
export function useGetTaskComments(taskId: string) {
  const { data: task } = useGetTask(taskId);

  return useQuery({
    queryKey: ['tasks', taskId, 'comments'],
    queryFn: () => fetchComments(taskId),
    enabled: !!task, // Only fetch comments after task loads
  });
}
\`\`\`

## Mutation Patterns

### Basic Mutation

\`\`\`tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateTaskRequest, Task } from '@shared/types/task';

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTaskRequest): Promise<Task> => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message ?? 'Failed to create task');
      }
      return res.json();
    },
    onSuccess: () => {
      // Invalidate task lists so they refetch
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}
\`\`\`

### Optimistic Updates

\`\`\`tsx
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateTaskInput): Promise<Task> => {
      const res = await fetch(\`/api/tasks/\${id}\`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update task');
      return res.json();
    },
    onMutate: async (updatedTask) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.detail(updatedTask.id) });

      // Snapshot previous value
      const previousTask = queryClient.getQueryData(taskKeys.detail(updatedTask.id));

      // Optimistically update
      queryClient.setQueryData(taskKeys.detail(updatedTask.id), (old: Task) => ({
        ...old,
        ...updatedTask,
      }));

      return { previousTask };
    },
    onError: (_err, updatedTask, context) => {
      // Rollback on error
      queryClient.setQueryData(taskKeys.detail(updatedTask.id), context?.previousTask);
    },
    onSettled: (_data, _error, variables) => {
      // Always refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.id) });
    },
  });
}
\`\`\`

## Using Hooks in Components

\`\`\`tsx
'use client';

import { useGetTasks } from '@/lib/api/task';
import { useCreateTask } from '@/lib/api/task';
import { TaskList } from '@/components/TaskList';

export function TasksPage() {
  const { data, isLoading, error } = useGetTasks();
  const createTask = useCreateTask();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <div>
      <TaskList tasks={data.data} />
      <button
        onClick={() => createTask.mutate({ title: 'New Task' })}
        disabled={createTask.isPending}
      >
        {createTask.isPending ? 'Creating...' : 'Add Task'}
      </button>
      {createTask.isError && <ErrorMessage message={createTask.error.message} />}
    </div>
  );
}
\`\`\`

## QueryClient Configuration

\`\`\`tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,      // Data fresh for 1 minute
      gcTime: 5 * 60 * 1000,     // Cache kept for 5 minutes
      retry: 1,                   // Retry once on failure
      refetchOnWindowFocus: false, // Disable for less aggressive refetching
    },
  },
});
\`\`\`

## Common Pitfalls

1. **Using string query keys** \u2014 Always use the factory pattern. String keys like \`'tasks'\` make invalidation error-prone.

2. **Not handling all states** \u2014 Every \`useQuery\` returns \`isLoading\`, \`error\`, and \`data\`. Handle all three in the component.

3. **Putting server data in Zustand** \u2014 TanStack Query IS the cache for server data. Don't duplicate it in Zustand. Use Zustand only for client-only state (UI state, selections, form state).

4. **Missing \`enabled\` flag** \u2014 Queries run immediately by default. Use \`enabled: false\` to defer until dependencies are ready.

5. **Not invalidating after mutations** \u2014 Always invalidate related queries in \`onSuccess\` or \`onSettled\` so the UI stays in sync.

6. **Error not thrown in queryFn** \u2014 \`fetch\` doesn't throw on HTTP errors. Always check \`res.ok\` and throw explicitly.

## Testing Notes

- In tests, create a fresh \`QueryClient\` per test with \`retry: false\`
- Wrap components in \`QueryClientProvider\` in test setup
- Use MSW to mock API responses (see \`msw-mocking\` skill)
- Test loading, success, and error states by controlling MSW responses
`,
    },
    {
      path: '.claude/skills/testcontainers.md',
      content: `# Skill: Testcontainers for PostgreSQL

## Overview

Testcontainers spins up real Docker containers for integration tests. We use it to test repositories against a real PostgreSQL database instead of mocking Drizzle queries. This ensures our SQL actually works.

**Requirement:** Docker must be running on the developer's machine.

## Setup

### Dependencies

\`\`\`json
{
  "devDependencies": {
    "@testcontainers/postgresql": "^10.0.0",
    "testcontainers": "^10.0.0"
  }
}
\`\`\`

### Basic Container Lifecycle

\`\`\`tsx
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

let container: StartedPostgreSqlContainer;
let db: NodePgDatabase;
let pool: Pool;

beforeAll(async () => {
  // Start PostgreSQL container \u2014 pulls image on first run
  container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('testdb')
    .withUsername('test')
    .withPassword('test')
    .start();

  // Create connection pool
  pool = new Pool({
    connectionString: container.getConnectionUri(),
  });

  // Initialize Drizzle
  db = drizzle(pool);

  // Run migrations or push schema
  await migrate(db, { migrationsFolder: './drizzle/migrations' });
}, 60_000); // 60s timeout for container startup

afterAll(async () => {
  await pool.end();
  await container.stop();
});
\`\`\`

## Test Isolation

Each test needs a clean database state. Two strategies:

### Strategy 1: Truncate Tables Between Tests (Recommended)

\`\`\`tsx
import { sql } from 'drizzle-orm';

beforeEach(async () => {
  // Truncate all tables, reset sequences
  await db.execute(sql\`
    DO $$ DECLARE
      r RECORD;
    BEGIN
      FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
      END LOOP;
    END $$;
  \`);
});
\`\`\`

### Strategy 2: Transaction Rollback Per Test

\`\`\`tsx
import { sql } from 'drizzle-orm';

beforeEach(async () => {
  await db.execute(sql\`BEGIN\`);
});

afterEach(async () => {
  await db.execute(sql\`ROLLBACK\`);
});
\`\`\`

## Full Repository Test Example

\`\`\`tsx
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { sql } from 'drizzle-orm';
import { TaskRepository } from './task.repository';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

describe('TaskRepository', () => {
  let container: StartedPostgreSqlContainer;
  let db: NodePgDatabase;
  let pool: Pool;
  let repository: TaskRepository;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();
    pool = new Pool({ connectionString: container.getConnectionUri() });
    db = drizzle(pool);
    await migrate(db, { migrationsFolder: './drizzle/migrations' });
    repository = new TaskRepository(db);
  }, 60_000);

  afterAll(async () => {
    await pool.end();
    await container.stop();
  });

  beforeEach(async () => {
    await db.execute(sql\`TRUNCATE TABLE tasks CASCADE\`);
  });

  describe('create', () => {
    it('creates a task with generated id and timestamps', async () => {
      const task = await repository.create({
        title: 'Test task',
      });

      expect(task.id).toBeDefined();
      expect(task.title).toBe('Test task');
      expect(task.status).toBe('active');
      expect(task.createdAt).toBeInstanceOf(Date);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('findById', () => {
    it('returns the task when it exists', async () => {
      const created = await repository.create({ title: 'Find me' });
      const found = await repository.findById(created.id);
      expect(found).toEqual(created);
    });

    it('returns null when task does not exist', async () => {
      const found = await repository.findById('00000000-0000-0000-0000-000000000000');
      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('returns all tasks ordered by creation date descending', async () => {
      await repository.create({ title: 'First' });
      await repository.create({ title: 'Second' });
      await repository.create({ title: 'Third' });

      const all = await repository.findAll();
      expect(all).toHaveLength(3);
      expect(all[0].title).toBe('Third');
    });

    it('returns empty array when no tasks exist', async () => {
      const all = await repository.findAll();
      expect(all).toEqual([]);
    });
  });

  describe('update', () => {
    it('updates fields and sets updatedAt', async () => {
      const created = await repository.create({ title: 'Original' });
      const updated = await repository.update(created.id, { title: 'Updated' });

      expect(updated?.title).toBe('Updated');
      expect(updated?.updatedAt.getTime()).toBeGreaterThan(created.updatedAt.getTime());
    });

    it('returns null when updating non-existent task', async () => {
      const result = await repository.update('non-existent', { title: 'Nope' });
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('deletes the task and returns true', async () => {
      const created = await repository.create({ title: 'Delete me' });
      const deleted = await repository.delete(created.id);
      expect(deleted).toBe(true);

      const found = await repository.findById(created.id);
      expect(found).toBeNull();
    });

    it('returns false for non-existent task', async () => {
      const deleted = await repository.delete('non-existent');
      expect(deleted).toBe(false);
    });
  });
});
\`\`\`

## Configuration Tips

### Vitest Timeout

Repository tests are slow due to container startup. Configure in \`vitest.config.ts\`:

\`\`\`tsx
export default defineConfig({
  test: {
    testTimeout: 30_000,      // 30s per test
    hookTimeout: 120_000,     // 120s for beforeAll (container startup)
  },
});
\`\`\`

### Reuse Containers Across Test Files

For faster test runs, use a shared container setup:

\`\`\`tsx
// test/setup-db.ts
import { PostgreSqlContainer } from '@testcontainers/postgresql';

let container: StartedPostgreSqlContainer;

export async function getTestDatabase() {
  if (!container) {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();
  }
  const pool = new Pool({ connectionString: container.getConnectionUri() });
  return { db: drizzle(pool), pool, container };
}
\`\`\`

### Docker Image Caching

Use a specific image tag (not \`latest\`) to avoid re-pulls:

\`\`\`tsx
new PostgreSqlContainer('postgres:16-alpine') // Always pulls the same image
\`\`\`

## Common Pitfalls

1. **Forgetting the timeout** \u2014 Container startup takes 5\u201315 seconds. Without \`{ timeout: 60_000 }\` on \`beforeAll\`, tests fail.

2. **Not cleaning between tests** \u2014 Without truncation or rollback, tests depend on each other's data. Always clean in \`beforeEach\`.

3. **Docker not running** \u2014 Tests fail with a connection error. Add a clear error message or skip tests if Docker is unavailable.

4. **Port conflicts** \u2014 Testcontainers uses random ports. Never hardcode ports \u2014 use \`container.getConnectionUri()\`.

5. **Forgetting to stop containers** \u2014 Always call \`container.stop()\` in \`afterAll\`. Leaked containers consume Docker resources.

6. **Slow parallel tests** \u2014 Each test file starting its own container is slow. Share containers across files when possible.
`,
    },
    {
      path: '.claude/skills/vitest-testing.md',
      content: `# Skill: Vitest Testing Patterns

## Overview

Vitest is the test runner for both frontend and backend. It's Vite-native, fast, and has a Jest-compatible API. We use it with Testing Library for component tests, with MSW for API mocking, and with Testcontainers for database integration tests.

## File Structure

\`\`\`
apps/web/src/
\u251C\u2500\u2500 components/__tests__/           # Component unit tests
\u2502   \u2514\u2500\u2500 {Component}.test.tsx
\u251C\u2500\u2500 app/{route}/__tests__/          # Page integration tests
\u2502   \u2514\u2500\u2500 page.test.tsx
\u251C\u2500\u2500 stores/__tests__/               # Store unit tests
\u2502   \u2514\u2500\u2500 {store}.test.ts
\u2514\u2500\u2500 vitest.setup.ts                 # Test setup (MSW, Testing Library)

apps/api/src/
\u251C\u2500\u2500 modules/{feature}/
\u2502   \u251C\u2500\u2500 {feature}.service.spec.ts      # Service unit tests
\u2502   \u251C\u2500\u2500 {feature}.repository.spec.ts   # Repository integration tests
\u2502   \u2514\u2500\u2500 {feature}.e2e.spec.ts          # Controller E2E tests
\u2514\u2500\u2500 vitest.config.ts
\`\`\`

## Configuration

### Frontend (apps/web/vitest.config.ts)

\`\`\`tsx
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    css: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, '../../libs/shared/src'),
    },
  },
});
\`\`\`

### Frontend Setup (apps/web/src/vitest.setup.ts)

\`\`\`tsx
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
\`\`\`

### Backend (apps/api/vitest.config.ts)

\`\`\`tsx
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.{spec,test}.ts'],
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../../libs/shared/src'),
    },
  },
});
\`\`\`

## Component Testing (Frontend)

### Basic Component Test

\`\`\`tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskCard } from '../TaskCard';

describe('TaskCard', () => {
  const defaultProps = {
    id: '1',
    title: 'Test Task',
    status: 'active' as const,
    onSelect: vi.fn(),
  };

  it('renders task title', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });

  it('calls onSelect when clicked', async () => {
    const user = userEvent.setup();
    render(<TaskCard {...defaultProps} />);

    await user.click(screen.getByRole('article'));
    expect(defaultProps.onSelect).toHaveBeenCalledWith('1');
  });

  it('applies completed styling when status is completed', () => {
    render(<TaskCard {...defaultProps} status="completed" />);
    expect(screen.getByRole('article')).toHaveClass('opacity-60');
  });
});
\`\`\`

### Testing with Providers (Integration)

\`\`\`tsx
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { taskHandlers } from '@/mocks/handlers/task';

const server = setupServer(...taskHandlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe('TasksPage', () => {
  it('loads and displays tasks', async () => {
    renderWithProviders(<TasksPage />);

    // Initially shows loading
    expect(screen.getByRole('status')).toBeInTheDocument();

    // After fetch, shows tasks
    await waitFor(() => {
      expect(screen.getByText('Set up project')).toBeInTheDocument();
    });
  });
});
\`\`\`

## Mocking Patterns

### Function Mocks

\`\`\`tsx
// Create mock
const mockFn = vi.fn();

// Mock return value
mockFn.mockReturnValue('value');
mockFn.mockResolvedValue('async value');

// Mock implementation
mockFn.mockImplementation((x) => x * 2);

// Assert calls
expect(mockFn).toHaveBeenCalledWith('arg1');
expect(mockFn).toHaveBeenCalledTimes(2);
\`\`\`

### Module Mocks

\`\`\`tsx
// Mock an entire module
vi.mock('@/lib/api/task', () => ({
  useGetTasks: vi.fn(),
}));

// Control the mock per test
import { useGetTasks } from '@/lib/api/task';

it('shows tasks', () => {
  vi.mocked(useGetTasks).mockReturnValue({
    data: { data: [{ id: '1', title: 'Task' }], total: 1 },
    isLoading: false,
    error: null,
  } as any);

  render(<TaskList />);
  expect(screen.getByText('Task')).toBeInTheDocument();
});
\`\`\`

### Spy on Existing Functions

\`\`\`tsx
const spy = vi.spyOn(repository, 'create');
spy.mockResolvedValue({ id: '1', title: 'Mocked' });

await service.create({ title: 'New Task' });
expect(spy).toHaveBeenCalledWith({ title: 'New Task' });

spy.mockRestore(); // Clean up
\`\`\`

## Service Unit Tests (Backend)

\`\`\`tsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TaskService } from './task.service';
import { NotFoundException } from '@nestjs/common';

describe('TaskService', () => {
  let service: TaskService;
  const mockRepository = {
    create: vi.fn(),
    findById: vi.fn(),
    findAll: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new TaskService(mockRepository as any);
  });

  it('creates a task and returns response type', async () => {
    const entity = {
      id: '1',
      title: 'New',
      status: 'active',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    };
    mockRepository.create.mockResolvedValue(entity);

    const result = await service.create({ title: 'New' });

    expect(result).toEqual({
      id: '1',
      title: 'New',
      status: 'active',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    });
  });

  it('throws NotFoundException when task not found', async () => {
    mockRepository.findById.mockResolvedValue(null);

    await expect(service.findById('999')).rejects.toThrow(NotFoundException);
  });
});
\`\`\`

## Test Organization Rules

1. **One \`describe\` per unit** \u2014 Component, service, or repository
2. **Nested \`describe\` for methods** \u2014 \`describe('create', () => { ... })\`
3. **Descriptive \`it\` names** \u2014 Start with a verb: "renders", "creates", "throws", "returns"
4. **AAA pattern** \u2014 Arrange, Act, Assert in every test
5. **Reset between tests** \u2014 \`vi.clearAllMocks()\` in \`beforeEach\`

## Common Pitfalls

1. **Not using \`userEvent.setup()\`** \u2014 Always call \`const user = userEvent.setup()\` before using \`user.click()\`. The setup creates a proper event simulation instance.

2. **Testing implementation details** \u2014 Test what the user sees, not internal state. Query by role, text, or label \u2014 not by class name or test ID.

3. **Missing \`waitFor\` for async** \u2014 Any component that fetches data needs \`await waitFor(() => expect(...))\` to wait for state updates.

4. **Shared mocks leaking** \u2014 Always \`vi.clearAllMocks()\` in \`beforeEach\` and \`server.resetHandlers()\` for MSW.

5. **No \`retry: false\` in test QueryClient** \u2014 Without this, tests wait for retries on failure, making them slow and flaky.

6. **Forgetting cleanup** \u2014 \`@testing-library/react\`'s \`cleanup\` should run after each test. Set it up in \`vitest.setup.ts\`.
`,
    },
    {
      path: '.claude/skills/zustand-state.md',
      content: `# Skill: Zustand State Management

## Overview

Zustand manages **client-only state** \u2014 UI toggles, selections, form inputs, sidebar open/close, active tabs. Server data (anything fetched from an API) lives in TanStack Query, not Zustand.

## File Structure

\`\`\`
apps/web/src/stores/
\u251C\u2500\u2500 {feature}.ts              # One store per feature
\u2514\u2500\u2500 __tests__/
    \u2514\u2500\u2500 {feature}.test.ts
\`\`\`

## Store Creation

### Basic Store

\`\`\`tsx
import { create } from 'zustand';

interface TaskUIState {
  // State
  selectedTaskId: string | null;
  isCreateFormOpen: boolean;
  filterStatus: 'all' | 'active' | 'completed';

  // Actions
  selectTask: (id: string | null) => void;
  toggleCreateForm: () => void;
  setFilterStatus: (status: TaskUIState['filterStatus']) => void;
  reset: () => void;
}

const initialState = {
  selectedTaskId: null,
  isCreateFormOpen: false,
  filterStatus: 'all' as const,
};

export const useTaskUIStore = create<TaskUIState>((set) => ({
  ...initialState,

  selectTask: (id) => set({ selectedTaskId: id }),
  toggleCreateForm: () => set((state) => ({ isCreateFormOpen: !state.isCreateFormOpen })),
  setFilterStatus: (filterStatus) => set({ filterStatus }),
  reset: () => set(initialState),
}));
\`\`\`

### Store with Derived State (Selectors)

Define selectors outside the store for reusability:

\`\`\`tsx
// Selectors \u2014 can compose with TanStack Query data
export const selectIsTaskSelected = (state: TaskUIState) => state.selectedTaskId !== null;
export const selectActiveFilter = (state: TaskUIState) => state.filterStatus;
\`\`\`

Use in components:

\`\`\`tsx
// GOOD \u2014 subscribes only to the slice it needs
const selectedTaskId = useTaskUIStore((state) => state.selectedTaskId);
const isSelected = useTaskUIStore(selectIsTaskSelected);

// BAD \u2014 subscribes to entire store, re-renders on any change
const store = useTaskUIStore();
\`\`\`

## Middleware

### DevTools (Development Only)

\`\`\`tsx
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useTaskUIStore = create<TaskUIState>()(
  devtools(
    (set) => ({
      // ... state and actions
    }),
    { name: 'TaskUIStore' }
  )
);
\`\`\`

### Persist (LocalStorage)

Only persist state that should survive page refreshes:

\`\`\`tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserPreferences {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
}

export const usePreferencesStore = create<UserPreferences>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    {
      name: 'user-preferences', // localStorage key
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }), // Only persist these fields, not actions
    }
  )
);
\`\`\`

## Using Stores in Components

\`\`\`tsx
'use client';

import { useTaskUIStore } from '@/stores/task';
import { useGetTasks } from '@/lib/api/task';
import { TaskList } from '@/components/TaskList';
import { TaskDetail } from '@/components/TaskDetail';
import { CreateTaskForm } from '@/components/CreateTaskForm';

export function TasksPage() {
  const { data } = useGetTasks();
  const selectedTaskId = useTaskUIStore((s) => s.selectedTaskId);
  const selectTask = useTaskUIStore((s) => s.selectTask);
  const isCreateFormOpen = useTaskUIStore((s) => s.isCreateFormOpen);
  const toggleCreateForm = useTaskUIStore((s) => s.toggleCreateForm);

  return (
    <div className="flex">
      <TaskList
        tasks={data?.data ?? []}
        selectedId={selectedTaskId}
        onSelect={selectTask}
      />
      {selectedTaskId && <TaskDetail id={selectedTaskId} />}
      <button onClick={toggleCreateForm}>New Task</button>
      {isCreateFormOpen && <CreateTaskForm onClose={toggleCreateForm} />}
    </div>
  );
}
\`\`\`

## Combining with TanStack Query

The boundary is clear:
- **TanStack Query** = server state (fetched data, loading/error states)
- **Zustand** = client state (UI selections, form state, preferences)

They work together but never overlap:

\`\`\`tsx
// Zustand holds the selected filter
const filterStatus = useTaskUIStore((s) => s.filterStatus);

// TanStack Query fetches data based on that filter
const { data } = useGetTasks({ status: filterStatus });
\`\`\`

## Testing Stores

\`\`\`tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { useTaskUIStore } from '../task';

describe('useTaskUIStore', () => {
  beforeEach(() => {
    // Reset store between tests
    useTaskUIStore.getState().reset();
  });

  it('selects a task', () => {
    useTaskUIStore.getState().selectTask('task-1');
    expect(useTaskUIStore.getState().selectedTaskId).toBe('task-1');
  });

  it('toggles create form', () => {
    expect(useTaskUIStore.getState().isCreateFormOpen).toBe(false);
    useTaskUIStore.getState().toggleCreateForm();
    expect(useTaskUIStore.getState().isCreateFormOpen).toBe(true);
  });

  it('resets to initial state', () => {
    useTaskUIStore.getState().selectTask('task-1');
    useTaskUIStore.getState().toggleCreateForm();
    useTaskUIStore.getState().reset();

    expect(useTaskUIStore.getState().selectedTaskId).toBeNull();
    expect(useTaskUIStore.getState().isCreateFormOpen).toBe(false);
  });
});
\`\`\`

## Common Pitfalls

1. **Storing server data in Zustand** \u2014 If data comes from an API, it belongs in TanStack Query. Zustand duplicating server data leads to stale data bugs.

2. **Subscribing to the whole store** \u2014 Always use a selector: \`useStore((s) => s.field)\`. Without a selector, the component re-renders on every store change.

3. **Not resetting stores in tests** \u2014 Zustand stores are singletons. Always reset in \`beforeEach\` to avoid test pollution.

4. **Complex computed state in stores** \u2014 Keep stores simple. Derive computed values in selectors or in the component. Don't store derived state.

5. **Forgetting \`partialize\` with persist** \u2014 Without \`partialize\`, the persist middleware serializes action functions too. Always specify which fields to persist.
`,
    },
  ];

  if (allowedSkills.length === 0) {
    return [];
  }

  return allSkills.filter((skill) => allowedSkills.includes(getSkillName(skill.path)));
}

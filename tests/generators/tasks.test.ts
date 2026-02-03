import { describe, it, expect } from 'vitest';
import { generateTasks } from '../../src/generators/tasks.js';

describe('generateTasks', () => {
  const files = generateTasks();

  it('should return 3 files', () => {
    expect(files).toHaveLength(3);
  });

  it('should generate tasks.json', () => {
    const tasksJson = files.find((f) => f.path === '.claude/tasks/tasks.json');
    expect(tasksJson).toBeDefined();
  });

  it('should generate next.md command', () => {
    const next = files.find((f) => f.path === '.claude/commands/next.md');
    expect(next).toBeDefined();
  });

  it('should generate batch.md command', () => {
    const batch = files.find((f) => f.path === '.claude/commands/batch.md');
    expect(batch).toBeDefined();
  });

  describe('tasks.json', () => {
    const tasksJson = files.find((f) => f.path === '.claude/tasks/tasks.json')!;

    it('should contain valid JSON', () => {
      expect(() => JSON.parse(tasksJson.content)).not.toThrow();
    });

    it('should have version 1.0', () => {
      const parsed = JSON.parse(tasksJson.content);
      expect(parsed.version).toBe('1.0');
    });

    it('should have null spec_id', () => {
      const parsed = JSON.parse(tasksJson.content);
      expect(parsed.spec_id).toBeNull();
    });

    it('should have null spec_path', () => {
      const parsed = JSON.parse(tasksJson.content);
      expect(parsed.spec_path).toBeNull();
    });

    it('should have sessions array with initial session', () => {
      const parsed = JSON.parse(tasksJson.content);
      expect(Array.isArray(parsed.sessions)).toBe(true);
      expect(parsed.sessions).toHaveLength(1);
      expect(parsed.sessions[0].id).toBe('S1');
    });

    it('should have a task with required fields (no phase)', () => {
      const parsed = JSON.parse(tasksJson.content);
      const task = parsed.sessions[0].tasks[0];
      expect(task.id).toBe('S1-T1');
      expect(task).toHaveProperty('title');
      expect(task).toHaveProperty('description');
      expect(task).toHaveProperty('priority');
      expect(task).toHaveProperty('status');
      expect(task).toHaveProperty('type');
      expect(task).toHaveProperty('depends_on');
      expect(task).toHaveProperty('assigned_agent');
      expect(task).toHaveProperty('done_when');
      expect(task).toHaveProperty('output');
      expect(task).not.toHaveProperty('phase');
    });

    it('should have session with required fields', () => {
      const parsed = JSON.parse(tasksJson.content);
      const session = parsed.sessions[0];
      expect(session).toHaveProperty('id');
      expect(session).toHaveProperty('title');
      expect(session).toHaveProperty('status');
      expect(session).toHaveProperty('priority');
      expect(session).toHaveProperty('depends_on');
      expect(session).toHaveProperty('tasks');
    });
  });

  describe('next.md', () => {
    const next = files.find((f) => f.path === '.claude/commands/next.md')!;

    it('should contain Task Navigator heading', () => {
      expect(next.content).toContain('# /next — Task Navigator');
    });

    it('should contain four modes', () => {
      expect(next.content).toContain('### Mode 1: Show Next');
      expect(next.content).toContain('### Mode 2: Implement');
      expect(next.content).toContain('### Mode 3: Batch');
      expect(next.content).toContain('### Mode 4: Session');
    });

    it('should reference tasks.json', () => {
      expect(next.content).toContain('.claude/tasks/tasks.json');
    });

    it('should contain $ARGUMENTS placeholder', () => {
      expect(next.content).toContain('$ARGUMENTS');
    });

    it('should reference skill agents for dispatch', () => {
      expect(next.content).toContain('.claude/agents/frontend-developer.md');
      expect(next.content).toContain('.claude/agents/backend-architect.md');
    });

    it('should load code docs before dispatching to agent', () => {
      expect(next.content).toContain('.claude/docs/files/');
      expect(next.content).toContain('gotchas');
      expect(next.content).toContain('subtle_bugs');
    });

    it('should not reference phase agents', () => {
      expect(next.content).not.toContain('frontend-phase-1');
      expect(next.content).not.toContain('backend-phase-4');
      expect(next.content).not.toContain('integration-phase-7');
    });

    it('should contain NEXT TASK display box', () => {
      expect(next.content).toContain('NEXT TASK');
    });

    it('should reference /batch for batch mode', () => {
      expect(next.content).toContain('/batch');
    });

    it('should support session selection mode', () => {
      expect(next.content).toContain('session {session-id}');
      expect(next.content).toContain('SESSION:');
    });
  });

  describe('batch.md', () => {
    const batch = files.find((f) => f.path === '.claude/commands/batch.md')!;

    it('should contain Parallel Session Executor heading', () => {
      expect(batch.content).toContain('# /batch — Parallel Session Executor');
    });

    it('should contain auto-scale table', () => {
      expect(batch.content).toContain('1–4');
      expect(batch.content).toContain('5–10');
      expect(batch.content).toContain('10+');
    });

    it('should reference tasks.json', () => {
      expect(batch.content).toContain('.claude/tasks/tasks.json');
    });

    it('should contain BATCH EXECUTION REPORT', () => {
      expect(batch.content).toContain('BATCH EXECUTION REPORT');
    });

    it('should contain $ARGUMENTS placeholder', () => {
      expect(batch.content).toContain('$ARGUMENTS');
    });
  });
});

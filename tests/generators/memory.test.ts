import { describe, it, expect } from 'vitest';
import { generateMemory } from '../../src/generators/memory.js';

describe('generateMemory', () => {
  it('should generate the correct number of files', () => {
    const result = generateMemory();
    expect(result).toHaveLength(7);
  });

  it('should generate summaries.md with structured format', () => {
    const result = generateMemory();
    const summaries = result.find(f => f.path === '.claude/memory/summaries.md');
    expect(summaries).toBeDefined();
    expect(summaries!.content).toContain('# Session Summaries');
    expect(summaries!.content).toContain('## Format');
    expect(summaries!.content).toContain('## Entries');
  });

  it('should generate decisions.md with ADR format', () => {
    const result = generateMemory();
    const decisions = result.find(f => f.path === '.claude/memory/decisions.md');
    expect(decisions).toBeDefined();
    expect(decisions!.content).toContain('# Architecture Decisions');
    expect(decisions!.content).toContain('## Format');
    expect(decisions!.content).toContain('ADR-XXX');
    expect(decisions!.content).toContain('## Decisions');
  });

  it('should generate valid JSON for tasks.json', () => {
    const result = generateMemory();
    const tasks = result.find(f => f.path === '.claude/memory/tasks.json');
    expect(tasks).toBeDefined();
    const parsed = JSON.parse(tasks!.content);
    expect(parsed).toHaveProperty('storyId', null);
    expect(parsed).toHaveProperty('features');
    expect(parsed).toHaveProperty('current_phase', null);
    expect(parsed).toHaveProperty('context_for_next', '');
  });

  it('should generate session-log.txt placeholder', () => {
    const result = generateMemory();
    const sessionLog = result.find(f => f.path === '.claude/memory/session-log.txt');
    expect(sessionLog).toBeDefined();
    expect(sessionLog!.content).toContain('# Session Log');
    expect(sessionLog!.content).toContain('ISO timestamp');
  });

  it('should generate auth-flow diagram with realistic JWT content', () => {
    const result = generateMemory();
    const authFlow = result.find(f => f.path === '.claude/memory/diagrams/auth-flow.md');
    expect(authFlow).toBeDefined();
    expect(authFlow!.content).toContain('```mermaid');
    expect(authFlow!.content).toContain('flowchart TD');
    expect(authFlow!.content).toContain('JWT');
    expect(authFlow!.content).toContain('httpOnly cookie');
    expect(authFlow!.content).toContain('## Key Details');
  });

  it('should generate navigation-flow diagram with routing content', () => {
    const result = generateMemory();
    const navFlow = result.find(f => f.path === '.claude/memory/diagrams/navigation-flow.md');
    expect(navFlow).toBeDefined();
    expect(navFlow!.content).toContain('```mermaid');
    expect(navFlow!.content).toContain('flowchart TD');
    expect(navFlow!.content).toContain('/dashboard');
    expect(navFlow!.content).toContain('/login');
    expect(navFlow!.content).toContain('## Key Details');
  });

  it('should generate data-fetching-flow diagram with API content', () => {
    const result = generateMemory();
    const dataFlow = result.find(f => f.path === '.claude/memory/diagrams/data-fetching-flow.md');
    expect(dataFlow).toBeDefined();
    expect(dataFlow!.content).toContain('```mermaid');
    expect(dataFlow!.content).toContain('flowchart TD');
    expect(dataFlow!.content).toContain('Cache');
    expect(dataFlow!.content).toContain('401');
    expect(dataFlow!.content).toContain('## Key Details');
  });

  it('should have correct diagram filenames', () => {
    const result = generateMemory();
    const paths = result.map(f => f.path);
    expect(paths).toContain('.claude/memory/diagrams/auth-flow.md');
    expect(paths).toContain('.claude/memory/diagrams/navigation-flow.md');
    expect(paths).toContain('.claude/memory/diagrams/data-fetching-flow.md');
  });
});

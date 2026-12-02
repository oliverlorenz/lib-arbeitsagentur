import { describe, expect, test } from 'vitest';
import { TaskService } from './task.service.js';
import { mockDoneTask, mockOpenTask, mockOpenTaskWithoutDue } from './task.mocks.js';

describe('TaskService', () => {
  describe('create', () => {
    test('generates an id and starts as not done', () => {
      const result = TaskService.create({ title: 'Lebenslauf aktualisieren' });

      expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(result.done).toBe(false);
    });
  });

  describe('filter', () => {
    const tasks = [mockDoneTask, mockOpenTaskWithoutDue, mockOpenTask];

    test('excludes done tasks by default, sorted by due date', () => {
      const result = TaskService.filter(tasks);

      expect(result.map((task) => task.id)).toEqual([mockOpenTask.id, mockOpenTaskWithoutDue.id]);
    });

    test('includes done tasks when includeDone is set', () => {
      const result = TaskService.filter(tasks, { includeDone: true });

      expect(result.map((task) => task.id)).toEqual([
        mockDoneTask.id,
        mockOpenTask.id,
        mockOpenTaskWithoutDue.id,
      ]);
    });

    test('keeps the order of two tasks that both have no due date', () => {
      const second = TaskService.create({ title: 'Zweite Aufgabe ohne Fälligkeit' });
      const result = TaskService.filter([mockOpenTaskWithoutDue, second]);

      expect(result.map((task) => task.id)).toEqual([mockOpenTaskWithoutDue.id, second.id]);
    });

    test('does not mutate the input array', () => {
      const original = [...tasks];
      TaskService.filter(tasks);

      expect(tasks).toEqual(original);
    });
  });

  describe('complete', () => {
    test('marks the task done and defaults doneOn to today', () => {
      const result = TaskService.complete(mockOpenTask);

      expect(result.done).toBe(true);
      expect(result.doneOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(result.notes).toBe(mockOpenTask.notes);
    });

    test('keeps an explicitly provided doneOn and notes', () => {
      const result = TaskService.complete(mockOpenTask, '2026-01-20', 'Erledigt beim Termin');

      expect(result.doneOn).toBe('2026-01-20');
      expect(result.notes).toBe('Erledigt beim Termin');
    });
  });
});

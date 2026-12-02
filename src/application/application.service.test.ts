import { describe, expect, test } from 'vitest';
import { ApplicationService } from './application.service.js';
import { mockApplication, mockOlderApplication } from './application.mocks.js';

describe('ApplicationService', () => {
  describe('create', () => {
    test('generates an id and createdAt when none is given', () => {
      const result = ApplicationService.create({
        notes: 'Initiativbewerbung',
        source: 'jobboerse',
      });

      expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(result.createdAt).toBeTypeOf('string');
      expect(result.notes).toBe('Initiativbewerbung');
    });

    test('keeps an explicitly provided createdAt', () => {
      const result = ApplicationService.create({ createdAt: '2026-01-01T00:00:00.000Z' });

      expect(result.createdAt).toBe('2026-01-01T00:00:00.000Z');
    });
  });

  describe('filter', () => {
    const applications = [mockApplication, mockOlderApplication];

    test('sorts newest first by default', () => {
      const result = ApplicationService.filter(applications, {});

      expect(result.map((application) => application.id)).toEqual([
        mockApplication.id,
        mockOlderApplication.id,
      ]);
    });

    test('filters by source', () => {
      const result = ApplicationService.filter(applications, { source: 'direkt' });

      expect(result).toEqual([mockOlderApplication]);
    });

    test('filters by status', () => {
      const result = ApplicationService.filter(applications, { status: 'beworben' });

      expect(result).toEqual([mockApplication]);
    });

    test('filters by since', () => {
      const result = ApplicationService.filter(applications, { since: '2026-01-01T00:00:00.000Z' });

      expect(result).toEqual([mockApplication]);
    });

    test('filters by until', () => {
      const result = ApplicationService.filter(applications, { until: '2025-12-31T23:59:59.999Z' });

      expect(result).toEqual([mockOlderApplication]);
    });

    test('applies a limit after sorting', () => {
      const result = ApplicationService.filter(applications, { limit: 1 });

      expect(result).toEqual([mockApplication]);
    });
  });

  describe('applyUpdate', () => {
    test('merges the patch onto the application', () => {
      const result = ApplicationService.applyUpdate(mockApplication, { status: 'eingeladen' });

      expect(result).toEqual({ ...mockApplication, status: 'eingeladen' });
    });
  });
});

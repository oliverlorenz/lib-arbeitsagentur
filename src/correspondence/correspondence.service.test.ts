import { describe, expect, test } from 'vitest';
import { CorrespondenceService } from './correspondence.service.js';
import { mockIncomingBescheid, mockOutgoingLetter } from './correspondence.mocks.js';
import type { CorrespondenceEntry } from './correspondence.types.js';

describe('CorrespondenceService', () => {
  describe('create', () => {
    test('computes an objectionDeadline for an incoming Bescheid', () => {
      const entry = CorrespondenceService.create({
        date: '2026-04-01',
        direction: 'eingehend',
        kind: 'bescheid',
        subject: 'Bewilligungsbescheid ALG I',
      });

      expect(entry.objectionDeadline).toBe('2026-05-07');
      expect(entry.id).toBeDefined();
    });

    test('does not compute an objectionDeadline for an outgoing letter', () => {
      const entry = CorrespondenceService.create({
        date: '2026-04-10',
        direction: 'ausgehend',
        kind: 'schreiben',
        subject: 'Änderung der Bankverbindung',
      });

      expect(entry.objectionDeadline).toBeUndefined();
    });

    test('does not compute an objectionDeadline for an incoming letter that is not a Bescheid', () => {
      const entry = CorrespondenceService.create({
        date: '2026-04-01',
        direction: 'eingehend',
        kind: 'email',
        subject: 'Terminbestätigung',
      });

      expect(entry.objectionDeadline).toBeUndefined();
    });

    test('passes receivedOn, delivery and state through to the deadline calculation', () => {
      const entry = CorrespondenceService.create({
        date: '2026-04-01',
        direction: 'eingehend',
        kind: 'bescheid',
        subject: 'Bewilligungsbescheid ALG I',
        receivedOn: '2026-04-02',
      });

      expect(entry.objectionDeadline).toBe('2026-05-04');
    });
  });

  describe('filter', () => {
    const entries = [mockIncomingBescheid, mockOutgoingLetter];

    test('returns entries newest first when no filter is given', () => {
      const result = CorrespondenceService.filter(entries);

      expect(result.map((entry) => entry.id)).toEqual(['cor-2', 'cor-1']);
    });

    test('filters by kind', () => {
      const result = CorrespondenceService.filter(entries, { kind: 'bescheid' });

      expect(result).toEqual([mockIncomingBescheid]);
    });

    test('filters by direction', () => {
      const result = CorrespondenceService.filter(entries, { direction: 'ausgehend' });

      expect(result).toEqual([mockOutgoingLetter]);
    });

    test('filters by since/until', () => {
      expect(CorrespondenceService.filter(entries, { since: '2026-04-05' })).toEqual([
        mockOutgoingLetter,
      ]);
      expect(CorrespondenceService.filter(entries, { until: '2026-04-05' })).toEqual([
        mockIncomingBescheid,
      ]);
    });

    test('limits the number of results', () => {
      const result = CorrespondenceService.filter(entries, { limit: 1 });

      expect(result).toEqual([mockOutgoingLetter]);
    });
  });

  describe('applyUpdate', () => {
    test('merges a patch into an existing entry', () => {
      const updated = CorrespondenceService.applyUpdate(mockOutgoingLetter, {
        notes: 'Bearbeitet am 2026-04-12',
      });

      expect(updated.notes).toBe('Bearbeitet am 2026-04-12');
      expect(updated.subject).toBe(mockOutgoingLetter.subject);
    });

    test('does not mutate the original entry', () => {
      const original: CorrespondenceEntry = { ...mockOutgoingLetter };
      CorrespondenceService.applyUpdate(original, { notes: 'geändert' });

      expect(original.notes).toBeUndefined();
    });
  });
});

import { describe, expect, test } from 'vitest';
import { DeadlineService } from './deadline.service.js';
import { mockRulesSummary } from './deadline.mocks.js';

describe('DeadlineService', () => {
  describe('calculateDeadline', () => {
    test('adds the given days without rolling when the result is a business day', () => {
      const result = DeadlineService.calculateDeadline({ start: '2026-06-01', days: 7 });

      expect(result).toEqual({ deadline: '2026-06-08', rolledForward: false });
    });

    test('rolls forward over a weekend to the next business day', () => {
      const result = DeadlineService.calculateDeadline({ start: '2026-01-01', days: 2 });

      expect(result).toEqual({ deadline: '2026-01-05', rolledForward: true });
    });

    test('combines months, weeks and days when all are given', () => {
      const result = DeadlineService.calculateDeadline({
        start: '2026-01-05',
        months: 1,
        weeks: 1,
        days: 1,
      });

      expect(result).toEqual({ deadline: '2026-02-13', rolledForward: false });
    });

    test('supports weeks without a days component', () => {
      const result = DeadlineService.calculateDeadline({ start: '2026-01-05', weeks: 1 });

      expect(result).toEqual({ deadline: '2026-01-12', rolledForward: false });
    });
  });

  describe('objectionDeadline', () => {
    test('applies the 4-day Zugangsvermutung and rolls over weekend and holiday', () => {
      const result = DeadlineService.objectionDeadline({ letterDate: '2026-04-01' });

      expect(result.deemedReceivedOn).toBe('2026-04-07');
      expect(result.deadline).toBe('2026-05-07');
      expect(result.reasoning.length).toBeGreaterThan(0);
    });

    test('does not roll the deemed-received date when the 4th day is already a business day', () => {
      const result = DeadlineService.objectionDeadline({ letterDate: '2026-06-01' });

      expect(result.deemedReceivedOn).toBe('2026-06-05');
      expect(
        result.reasoning.some((line) => line.includes('Zugang auf den nächsten Werktag')),
      ).toBe(false);
    });

    test('uses receivedOn directly when provided', () => {
      const result = DeadlineService.objectionDeadline({ receivedOn: '2026-06-15' });

      expect(result.deemedReceivedOn).toBe('2026-06-15');
      expect(result.deadline).toBe('2026-07-15');
    });

    test('rolls the deadline forward when it lands on a weekend', () => {
      const result = DeadlineService.objectionDeadline({ receivedOn: '2026-07-15' });

      expect(result.deadline).toBe('2026-08-17');
      expect(result.reasoning.some((line) => line.includes('Fristende'))).toBe(true);
    });

    test('treats personal delivery as same-day receipt', () => {
      const result = DeadlineService.objectionDeadline({
        letterDate: '2026-06-15',
        delivery: 'personal',
      });

      expect(result.deemedReceivedOn).toBe('2026-06-15');
    });

    test('throws when neither letterDate nor receivedOn is given', () => {
      expect(() => DeadlineService.objectionDeadline({})).toThrow(
        'objectionDeadline requires either letterDate or receivedOn',
      );
    });
  });

  describe('registrationDeadlines', () => {
    test('requires job-seeker registration 3 months before employment ends when there is enough notice', () => {
      const result = DeadlineService.registrationDeadlines({
        learnedOn: '2026-09-01',
        employmentEnd: '2026-12-01',
      });

      expect(result.jobSeekerRegistrationDeadline).toBe('2026-09-01');
      expect(result.jobSeekerRegistrationReason).toContain('3 Monate');
    });

    test('falls back to a 3-day deadline when less than 3 months remain', () => {
      const result = DeadlineService.registrationDeadlines({
        learnedOn: '2026-11-01',
        employmentEnd: '2026-12-01',
      });

      expect(result.jobSeekerRegistrationDeadline).toBe('2026-11-04');
      expect(result.jobSeekerRegistrationReason).toContain('3 Tagen');
    });

    test('falls back to a 3-day deadline when no employment end date is given', () => {
      const result = DeadlineService.registrationDeadlines({ learnedOn: '2026-11-01' });

      expect(result.jobSeekerRegistrationDeadline).toBe('2026-11-04');
      expect(result.unemploymentRegistrationDeadline).toBeUndefined();
    });
  });

  describe('unemploymentBenefitDuration', () => {
    test('returns 0 months when the minimum insurance period is not met', () => {
      const result = DeadlineService.unemploymentBenefitDuration({
        age: 30,
        monthsInsuredLast5Years: 8,
      });

      expect(result.durationMonths).toBe(0);
      expect(result.note).toBeDefined();
    });

    test('computes the base table for 12 months insured', () => {
      const result = DeadlineService.unemploymentBenefitDuration({
        age: 30,
        monthsInsuredLast5Years: 12,
      });

      expect(result).toEqual({ durationMonths: 6, ageBonusApplied: false });
    });

    test('caps duration at 12 months for the base table', () => {
      const result = DeadlineService.unemploymentBenefitDuration({
        age: 30,
        monthsInsuredLast5Years: 24,
      });

      expect(result.durationMonths).toBe(12);
    });

    test('flags that the age-based extension is not computed for 50+', () => {
      const result = DeadlineService.unemploymentBenefitDuration({
        age: 55,
        monthsInsuredLast5Years: 30,
      });

      expect(result.ageBonusApplied).toBe(false);
      expect(result.note).toContain('50 Jahren');
    });
  });

  describe('rules', () => {
    test('returns a known topic summary', () => {
      const result = DeadlineService.rules('meldepflicht');

      expect(result).toEqual(mockRulesSummary);
    });

    test('returns undefined for an unknown topic', () => {
      expect(DeadlineService.rules('unbekanntes-thema')).toBeUndefined();
    });
  });
});

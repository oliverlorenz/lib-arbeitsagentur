import { describe, expect, test } from 'vitest';
import { PublicHolidayService } from './holiday.service.js';

describe('PublicHolidayService', () => {
  describe('getHolidays', () => {
    test('includes every national holiday for 2026, correctly computed from Easter', () => {
      const holidays = PublicHolidayService.getHolidays(2026);
      const byName = new Map(holidays.map((holiday) => [holiday.name, holiday.date]));

      expect(byName.get('Neujahr')).toBe('2026-01-01');
      expect(byName.get('Karfreitag')).toBe('2026-04-03');
      expect(byName.get('Ostermontag')).toBe('2026-04-06');
      expect(byName.get('Tag der Arbeit')).toBe('2026-05-01');
      expect(byName.get('Christi Himmelfahrt')).toBe('2026-05-14');
      expect(byName.get('Pfingstmontag')).toBe('2026-05-25');
      expect(byName.get('Tag der Deutschen Einheit')).toBe('2026-10-03');
      expect(byName.get('1. Weihnachtstag')).toBe('2026-12-25');
      expect(byName.get('2. Weihnachtstag')).toBe('2026-12-26');
    });

    test('includes Fronleichnam only when no state filter excludes it', () => {
      const unfiltered = PublicHolidayService.getHolidays(2026);
      expect(unfiltered.some((holiday) => holiday.name === 'Fronleichnam')).toBe(true);
    });

    test('restricts state-specific holidays to the given Bundesland', () => {
      const berlin = PublicHolidayService.getHolidays(2026, 'BE');
      const bavaria = PublicHolidayService.getHolidays(2026, 'BY');

      expect(berlin.some((holiday) => holiday.name === 'Fronleichnam')).toBe(false);
      expect(bavaria.some((holiday) => holiday.name === 'Fronleichnam')).toBe(true);
      expect(berlin.some((holiday) => holiday.name === 'Internationaler Frauentag')).toBe(true);
      expect(bavaria.some((holiday) => holiday.name === 'Internationaler Frauentag')).toBe(false);
    });

    test('computes Buß- und Bettag as the Wednesday before November 23', () => {
      const saxony = PublicHolidayService.getHolidays(2026, 'SN');
      const bussUndBettag = saxony.find((holiday) => holiday.name === 'Buß- und Bettag');

      expect(bussUndBettag?.date).toBe('2026-11-18');
    });

    test('sorts holidays chronologically', () => {
      const holidays = PublicHolidayService.getHolidays(2026, 'BY');
      const dates = holidays.map((holiday) => holiday.date);

      expect(dates).toEqual([...dates].sort());
    });
  });

  describe('isHoliday', () => {
    test('returns true for a known national holiday', () => {
      expect(PublicHolidayService.isHoliday(new Date('2026-12-25T00:00:00.000Z'))).toBe(true);
    });

    test('returns false for an ordinary day', () => {
      expect(PublicHolidayService.isHoliday(new Date('2026-06-15T00:00:00.000Z'))).toBe(false);
    });

    test('respects the state filter', () => {
      const fronleichnam = new Date('2026-06-04T00:00:00.000Z');
      expect(PublicHolidayService.isHoliday(fronleichnam, 'BY')).toBe(true);
      expect(PublicHolidayService.isHoliday(fronleichnam, 'BE')).toBe(false);
    });
  });
});

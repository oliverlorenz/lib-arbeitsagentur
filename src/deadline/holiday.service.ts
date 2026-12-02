import type { Bundesland, Holiday } from './deadline.types.js';

const NATIONAL: readonly string[] = [
  'Neujahr',
  'Karfreitag',
  'Ostermontag',
  'Tag der Arbeit',
  'Christi Himmelfahrt',
  'Pfingstmontag',
  'Tag der Deutschen Einheit',
  '1. Weihnachtstag',
  '2. Weihnachtstag',
];

const FIXED_DATES = new Map<string, [number, number]>([
  ['Neujahr', [1, 1]],
  ['Heilige Drei Könige', [1, 6]],
  ['Tag der Arbeit', [5, 1]],
  ['Mariä Himmelfahrt', [8, 15]],
  ['Reformationstag', [10, 31]],
  ['Allerheiligen', [11, 1]],
  ['Tag der Deutschen Einheit', [10, 3]],
  ['Internationaler Frauentag', [3, 8]],
  ['Weltkindertag', [9, 20]],
  ['1. Weihnachtstag', [12, 25]],
  ['2. Weihnachtstag', [12, 26]],
]);

const EASTER_OFFSETS = new Map<string, number>([
  ['Karfreitag', -2],
  ['Ostermontag', 1],
  ['Christi Himmelfahrt', 39],
  ['Pfingstmontag', 50],
  ['Fronleichnam', 60],
]);

const STATE_HOLIDAYS: Record<string, readonly Bundesland[]> = {
  'Heilige Drei Könige': ['BW', 'BY', 'ST'],
  Fronleichnam: ['BW', 'BY', 'HE', 'NW', 'RP', 'SL'],
  'Mariä Himmelfahrt': ['SL'],
  Reformationstag: ['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH'],
  Allerheiligen: ['BW', 'BY', 'NW', 'RP', 'SL'],
  'Buß- und Bettag': ['SN'],
  'Internationaler Frauentag': ['BE', 'MV'],
  Weltkindertag: ['TH'],
};

export class PublicHolidayService {
  public static getHolidays(year: number, state?: Bundesland): Holiday[] {
    const easterSunday = PublicHolidayService.getEasterSunday(year);
    const holidays: Holiday[] = [];

    for (const name of NATIONAL) {
      holidays.push({ name, date: PublicHolidayService.resolveDate(year, name, easterSunday) });
    }

    for (const [name, states] of Object.entries(STATE_HOLIDAYS)) {
      if (state === undefined || states.includes(state)) {
        holidays.push({ name, date: PublicHolidayService.resolveDate(year, name, easterSunday) });
      }
    }

    return holidays.sort((a, b) => a.date.localeCompare(b.date));
  }

  public static isHoliday(date: Date, state?: Bundesland): boolean {
    const holidays = PublicHolidayService.getHolidays(date.getUTCFullYear(), state);
    const isoDate = date.toISOString().slice(0, 10);
    return holidays.some((holiday) => holiday.date === isoDate);
  }

  private static resolveDate(year: number, name: string, easterSunday: Date): string {
    const fixedDate = FIXED_DATES.get(name);
    if (fixedDate !== undefined) {
      const [month, day] = fixedDate;
      return PublicHolidayService.toIsoDate(new Date(Date.UTC(year, month - 1, day)));
    }

    const offset = EASTER_OFFSETS.get(name);
    if (offset !== undefined) {
      const result = new Date(easterSunday);
      result.setUTCDate(result.getUTCDate() + offset);
      return PublicHolidayService.toIsoDate(result);
    }

    return PublicHolidayService.toIsoDate(PublicHolidayService.getBussUndBettag(year));
  }

  private static getBussUndBettag(year: number): Date {
    const date = new Date(Date.UTC(year, 10, 22));
    while (date.getUTCDay() !== 3) {
      date.setUTCDate(date.getUTCDate() - 1);
    }
    return date;
  }

  private static getEasterSunday(year: number): Date {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(year, month - 1, day));
  }

  private static toIsoDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}

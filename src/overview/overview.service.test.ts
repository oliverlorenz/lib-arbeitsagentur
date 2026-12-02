import { describe, expect, test } from 'vitest';
import { CaseFileOverviewService } from './overview.service.js';
import {
  mockAppointmentFarFuture,
  mockAppointmentInTenDays,
  mockAppointmentInTwoDays,
  mockApplicationInFebruary,
  mockApplicationInJanuary,
  mockApplicationWithoutDetails,
  mockCancelledAppointmentSoon,
  mockExpiredDeadline,
  mockFarDeadline,
  mockFutureTask,
  mockOverdueTask,
  mockUrgentDeadline,
} from './overview.mocks.js';

describe('CaseFileOverviewService', () => {
  describe('buildOverview', () => {
    test('aggregates upcoming appointments, open deadlines and alerts within the default horizon', () => {
      const overview = CaseFileOverviewService.buildOverview({
        applications: [mockApplicationInJanuary, mockApplicationInFebruary],
        appointments: [
          mockAppointmentInTwoDays,
          mockAppointmentInTenDays,
          mockAppointmentFarFuture,
          mockCancelledAppointmentSoon,
        ],
        tasks: [mockOverdueTask, mockFutureTask],
        correspondence: [mockUrgentDeadline, mockFarDeadline, mockExpiredDeadline],
      });

      expect(overview.upcomingAppointments).toEqual([
        mockAppointmentInTwoDays,
        mockAppointmentInTenDays,
      ]);
      expect(overview.openDeadlines).toEqual([mockUrgentDeadline, mockFarDeadline]);
      expect(overview.applicationCount).toBe(2);
      expect(overview.alerts).toContain('1 überfällige Aufgabe(n)');
      expect(overview.alerts).toContain('1 Widerspruchsfrist(en) laufen innerhalb von 3 Tagen ab');
      expect(overview.alerts).toContain('1 Termin(e) innerhalb von 3 Tagen');
    });

    test('respects a custom horizonDays', () => {
      const overview = CaseFileOverviewService.buildOverview(
        {
          applications: [],
          appointments: [mockAppointmentInTwoDays, mockAppointmentInTenDays],
          tasks: [],
          correspondence: [],
        },
        5,
      );

      expect(overview.upcomingAppointments).toEqual([mockAppointmentInTwoDays]);
    });

    test('returns no alerts when nothing is overdue or urgent', () => {
      const overview = CaseFileOverviewService.buildOverview({
        applications: [],
        appointments: [mockAppointmentFarFuture],
        tasks: [mockFutureTask],
        correspondence: [mockFarDeadline],
      });

      expect(overview.alerts).toEqual([]);
    });
  });

  describe('formatProofOfApplications', () => {
    test('formats as a markdown table by default', () => {
      const result = CaseFileOverviewService.formatProofOfApplications(
        [mockApplicationInJanuary, mockApplicationInFebruary],
        '2026-01-01',
        '2026-12-31',
      );

      expect(result).toContain('| Datum | Quelle | Kanal | Status | Notizen |');
      expect(result).toContain('| 2026-01-05 | Indeed | online | gesendet |  |');
    });

    test('filters by since/until', () => {
      const result = CaseFileOverviewService.formatProofOfApplications(
        [mockApplicationInJanuary, mockApplicationInFebruary],
        '2026-01-01',
        '2026-01-31',
      );

      expect(result).toContain('Indeed');
      expect(result).not.toContain('Firma, mit Komma');
    });

    test('formats as CSV and escapes commas and quotes', () => {
      const result = CaseFileOverviewService.formatProofOfApplications(
        [mockApplicationInFebruary],
        '2026-01-01',
        '2026-12-31',
        'csv',
      );

      expect(result).toContain('Datum,Quelle,Kanal,Status,Notizen');
      expect(result).toContain('"Firma, mit Komma"');
      expect(result).toContain('"Enthält ""Zitat"" und Komma, zum Testen"');
    });

    test('renders empty strings for missing optional fields in both formats', () => {
      const markdown = CaseFileOverviewService.formatProofOfApplications(
        [mockApplicationWithoutDetails],
        '2026-01-01',
        '2026-12-31',
      );
      const csv = CaseFileOverviewService.formatProofOfApplications(
        [mockApplicationWithoutDetails],
        '2026-01-01',
        '2026-12-31',
        'csv',
      );

      expect(markdown).toContain('| 2026-03-01 |  |  |  |  |');
      expect(csv).toContain('2026-03-01,,,,');
    });
  });
});

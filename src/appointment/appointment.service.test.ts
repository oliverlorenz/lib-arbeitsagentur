import { describe, expect, test } from 'vitest';
import { AppointmentService } from './appointment.service.js';
import { mockPastAppointment, mockUpcomingAppointment } from './appointment.mocks.js';

describe('AppointmentService', () => {
  describe('create', () => {
    test('generates an id and defaults status to planned', () => {
      const result = AppointmentService.create({
        kind: 'Meldetermin',
        startsAt: '2099-01-01T09:00:00.000Z',
      });

      expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(result.status).toBe('planned');
    });

    test('keeps an explicitly provided status', () => {
      const result = AppointmentService.create({
        kind: 'Meldetermin',
        startsAt: '2099-01-01T09:00:00.000Z',
        status: 'rescheduled',
      });

      expect(result.status).toBe('rescheduled');
    });
  });

  describe('filter', () => {
    const appointments = [mockUpcomingAppointment, mockPastAppointment];

    test('sorts chronologically by default', () => {
      const result = AppointmentService.filter(appointments);

      expect(result.map((appointment) => appointment.id)).toEqual([
        mockPastAppointment.id,
        mockUpcomingAppointment.id,
      ]);
    });

    test('excludes past appointments when upcomingOnly is set', () => {
      const result = AppointmentService.filter(appointments, { upcomingOnly: true });

      expect(result).toEqual([mockUpcomingAppointment]);
    });

    test('does not mutate the input array', () => {
      const original = [...appointments];
      AppointmentService.filter(appointments);

      expect(appointments).toEqual(original);
    });
  });

  describe('applyUpdate', () => {
    test('merges the patch onto the appointment', () => {
      const result = AppointmentService.applyUpdate(mockUpcomingAppointment, {
        status: 'attended',
      });

      expect(result).toEqual({ ...mockUpcomingAppointment, status: 'attended' });
    });
  });
});

import type { Appointment } from './appointment.types.js';

export const mockPastAppointment: Appointment = {
  id: '11111111-1111-1111-1111-111111111111',
  kind: 'Meldetermin',
  startsAt: '2020-01-10T09:00:00.000Z',
  status: 'attended',
};

export const mockUpcomingAppointment: Appointment = {
  id: '22222222-2222-2222-2222-222222222222',
  kind: 'Beratung',
  startsAt: '2099-01-10T09:00:00.000Z',
  purpose: 'Standortgespräch',
  withWhom: 'Frau Schmidt',
  status: 'planned',
};

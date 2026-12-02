import type { Application } from '../application/index.js';
import type { Appointment } from '../appointment/index.js';
import type { CorrespondenceEntry } from '../correspondence/index.js';
import type { Task } from '../task/index.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function isoAt(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * DAY_MS).toISOString();
}

function dateAt(offsetDays: number): string {
  return isoAt(offsetDays).slice(0, 10);
}

export const mockAppointmentInTwoDays: Appointment = {
  id: 'appt-soon',
  kind: 'Beratung',
  startsAt: isoAt(2),
  status: 'planned',
};

export const mockAppointmentInTenDays: Appointment = {
  id: 'appt-later',
  kind: 'Meldetermin',
  startsAt: isoAt(10),
  status: 'planned',
};

export const mockAppointmentFarFuture: Appointment = {
  id: 'appt-far',
  kind: 'Beratung',
  startsAt: isoAt(30),
  status: 'planned',
};

export const mockCancelledAppointmentSoon: Appointment = {
  id: 'appt-cancelled',
  kind: 'Beratung',
  startsAt: isoAt(1),
  status: 'cancelled',
};

export const mockOverdueTask: Task = {
  id: 'task-overdue',
  title: 'Bewerbung nachreichen',
  due: dateAt(-5),
  done: false,
};

export const mockFutureTask: Task = {
  id: 'task-future',
  title: 'Vorstellungsgespräch vorbereiten',
  due: dateAt(5),
  done: false,
};

export const mockUrgentDeadline: CorrespondenceEntry = {
  id: 'cor-urgent',
  date: dateAt(-10),
  direction: 'eingehend',
  kind: 'bescheid',
  subject: 'Bewilligungsbescheid',
  objectionDeadline: dateAt(2),
};

export const mockFarDeadline: CorrespondenceEntry = {
  id: 'cor-far',
  date: dateAt(-5),
  direction: 'eingehend',
  kind: 'bescheid',
  subject: 'Änderungsbescheid',
  objectionDeadline: dateAt(20),
};

export const mockExpiredDeadline: CorrespondenceEntry = {
  id: 'cor-expired',
  date: dateAt(-60),
  direction: 'eingehend',
  kind: 'bescheid',
  subject: 'Alter Bescheid',
  objectionDeadline: dateAt(-30),
};

export const mockApplicationInJanuary: Application = {
  id: 'app-1',
  createdAt: '2026-01-05T10:00:00.000Z',
  source: 'Indeed',
  channel: 'online',
  status: 'gesendet',
};

export const mockApplicationWithoutDetails: Application = {
  id: 'app-3',
  createdAt: '2026-03-01T10:00:00.000Z',
};

export const mockApplicationInFebruary: Application = {
  id: 'app-2',
  createdAt: '2026-02-12T10:00:00.000Z',
  source: 'Firma, mit Komma',
  channel: 'post',
  status: 'absage',
  notes: 'Enthält "Zitat" und Komma, zum Testen',
};

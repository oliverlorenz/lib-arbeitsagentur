import type { Application } from './application.types.js';

export const mockApplication: Application = {
  id: '11111111-1111-1111-1111-111111111111',
  notes: 'Initiativbewerbung',
  source: 'jobboerse',
  status: 'beworben',
  channel: 'online',
  createdAt: '2026-01-10T09:00:00.000Z',
};

export const mockOlderApplication: Application = {
  id: '22222222-2222-2222-2222-222222222222',
  notes: 'Bewerbung auf Ausschreibung',
  source: 'direkt',
  status: 'abgelehnt',
  channel: 'post',
  createdAt: '2025-12-01T09:00:00.000Z',
};

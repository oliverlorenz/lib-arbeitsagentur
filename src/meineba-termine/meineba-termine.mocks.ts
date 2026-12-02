import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { MeineBaTermin, MeineBaTermineConfig } from './meineba-termine.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockTermineConfig: MeineBaTermineConfig = {
  listEndpoint: 'https://meineba-termine.invalid/termine',
};

export const mockTermin: MeineBaTermin = {
  id: 'termin-1',
  subject: 'Beratungsgespräch',
  startsAt: '2026-04-10T09:00:00.000Z',
  endsAt: '2026-04-10T09:30:00.000Z',
  location: 'Agentur für Arbeit Musterstadt, Zimmer 12',
  office: 'Musterstadt',
  cancellable: true,
};

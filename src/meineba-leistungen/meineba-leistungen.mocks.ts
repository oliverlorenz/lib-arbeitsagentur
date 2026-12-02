import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { Leistungen, MeineBaLeistungenConfig } from './meineba-leistungen.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockLeistungenConfig: MeineBaLeistungenConfig = {
  endpoint: 'https://meineba-leistungen.invalid/leistungen',
};

export const mockLeistungen: Leistungen = {
  grants: [
    {
      id: 'grant-1',
      type: 'Arbeitslosengeld',
      dailyRateCents: 4250,
      validFrom: '2026-01-01T00:00:00.000Z',
      validUntil: '2026-06-30T00:00:00.000Z',
    },
  ],
  payments: [
    {
      id: 'payment-1',
      amountCents: 127500,
      paidOn: '2026-02-01T00:00:00.000Z',
      periodStart: '2026-01-01T00:00:00.000Z',
      periodEnd: '2026-01-31T00:00:00.000Z',
    },
  ],
};

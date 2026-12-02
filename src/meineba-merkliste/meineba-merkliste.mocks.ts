import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { MeineBaMerklisteConfig, MerklisteEntry } from './meineba-merkliste.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockMerklisteConfig: MeineBaMerklisteConfig = {
  listEndpoint: 'https://meineba-merkliste.invalid/merkliste',
  setEndpoint: 'https://meineba-merkliste.invalid/merkliste',
  removeEndpoint: 'https://meineba-merkliste.invalid/merkliste',
};

export const mockMerklisteEntry: MerklisteEntry = {
  referenceNumber: '10000-1234567890-S',
  note: 'Klingt interessant, Gehalt klären.',
  status: 'BEWORBEN',
  addedAt: '2026-03-20T00:00:00.000Z',
};

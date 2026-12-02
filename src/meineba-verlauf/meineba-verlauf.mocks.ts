import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type {
  MeineBaVerlaufConfig,
  VerlaufEntry,
  VerlaufEntryDetail,
} from './meineba-verlauf.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockVerlaufConfig: MeineBaVerlaufConfig = {
  listEndpoint: 'https://meineba-verlauf.invalid/verlauf',
  entryEndpoint: 'https://meineba-verlauf.invalid/verlauf',
};

export const mockVerlaufEntry: VerlaufEntry = {
  id: 'entry-1',
  type: 'bescheid',
  title: 'Bewilligungsbescheid Arbeitslosengeld',
  date: '2026-03-15T00:00:00.000Z',
  summary: 'Bewilligung für 6 Monate.',
};

export const mockVerlaufEntryDetail: VerlaufEntryDetail = {
  ...mockVerlaufEntry,
  documents: [{ id: 'doc-1', fileName: 'bewilligungsbescheid.pdf', sizeBytes: 54321 }],
};

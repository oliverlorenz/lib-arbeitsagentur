import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type {
  AntragDetail,
  AntragSummary,
  MeineBaAntraegeConfig,
} from './meineba-antraege.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockAntraegeConfig: MeineBaAntraegeConfig = {
  listEndpoint: 'https://meineba-antraege.invalid/antraege',
  detailEndpoint: 'https://meineba-antraege.invalid/antrag',
};

export const mockAntragSummary: AntragSummary = {
  aueVersion: 'v1',
  vorgangsId: 'vorgang-1',
  subject: 'Antrag auf Arbeitslosengeld',
  status: 'in Bearbeitung',
  actionRequired: true,
  submittedAt: '2026-03-01T00:00:00.000Z',
};

export const mockAntragDetail: AntragDetail = {
  ...mockAntragSummary,
  requiredActions: ['Lebenslauf nachreichen'],
  documents: [{ id: 'doc-1', fileName: 'antrag.pdf', sizeBytes: 98765 }],
};

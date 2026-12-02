import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type {
  GespeicherteSuche,
  MeineBaGespeicherteSuchenConfig,
} from './meineba-gespeicherte-suchen.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockGespeicherteSuchenConfig: MeineBaGespeicherteSuchenConfig = {
  endpoint: 'https://meineba-gespeicherte-suchen.invalid/suchen',
};

export const mockGespeicherteSuche: GespeicherteSuche = {
  id: 'suche-1',
  name: 'Softwareentwickler Berlin',
  query: 'was=Softwareentwickler&wo=Berlin',
  emailAlertsEnabled: true,
  createdAt: '2026-02-10T00:00:00.000Z',
};

import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { RawOffice } from './office.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockRawOffice: RawOffice = {
  identifier: '26101',
  dienststellenType: 'Arbeitsagenturen',
  type: 'Hauptsitz',
  title: 'Agentur für Arbeit Oldenburg-Wilhelmshaven',
  url: 'https://www.arbeitsagentur.de/vor-ort/oldenburg-wilhelmshaven',
  visitingAddress: { street: 'Stau 70', zipCode: '26122', city: 'Oldenburg' },
};

export const mockRawJobcenter: RawOffice = {
  identifier: '26106',
  dienststellenType: 'Jobcenter',
  type: 'Hauptsitz',
  title: 'Jobcenter Oldenburg',
  url: 'https://www.arbeitsagentur.de/vor-ort/jobcenter/jobcenter-oldenburg-oldenburg.html',
  visitingAddress: { street: 'Stau 70', zipCode: '26122', city: 'Oldenburg' },
};

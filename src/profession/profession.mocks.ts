import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { RawBerufDetail, RawBerufSearchItem } from './profession.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockRawBerufSearchItem: RawBerufSearchItem = {
  id: 58689,
  kurzBezeichnungNeutral: 'Bioinformatiker/in',
};

export const mockRawBerufDetail: RawBerufDetail = {
  id: 58689,
  codenr: 'B 43134-11400',
  kldb2010: 'B 43134',
  bezeichnungNeutral: 'Bioinformatiker/Bioinformatikerin',
  taetigkeitsfelder: [{ id: 94542, kurzBezeichnungNeutral: 'Softwareentwicklung' }],
  anpassungsweiterbildungen: [
    { id: 122920, kurzBezeichnungNeutral: 'Software-, Webentwicklung, Programmierung' },
  ],
  aufstiegsweiterbildungen: [
    { id: 93683, kurzBezeichnungNeutral: 'Bioinformatik (weiterführend)' },
  ],
  infofelder: [
    { id: 'b10-0', ueberschrift: 'Die Tätigkeit im Überblick', content: '<p>...</p>' },
    { id: 'b30-0', ueberschrift: 'Zugang zur Tätigkeit', content: '<p>...</p>' },
    { id: 'b50-0', ueberschrift: 'Verdienst/Einkommen', content: '<p>...</p>' },
  ],
};

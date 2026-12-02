import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { RawJobDetails, RawJobSearchResultItem } from './job-search.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockRawJobSearchResultItem: RawJobSearchResultItem = {
  referenznummer: '10000-1183300826-S',
  stellenangebotsTitel: 'Programmierung mit Python',
  hauptberuf: 'Informatiker/in',
  alleBerufe: ['Informatiker/in'],
  firma: 'alfatraining Bildungszentrum GmbH',
  arbeitgeberKundennummerHash: 'B1uI-VVbWW1P5U3F8Dc8FWLNlcfpehFSi__pNJ8EbIo=',
  stellenangebotsart: 'SELBSTAENDIGKEIT',
  arbeitszeitVollzeit: true,
  homeofficemoeglich: true,
  homeofficetyp: 'NACH_VEREINBARUNG',
  vertragsdauer: 'KEINE_ANGABE',
  verguetungsangabe: 'KEINE_ANGABEN',
  eintrittszeitraum: { von: '2026-12-21' },
  veroeffentlichungszeitraum: { von: '2026-11-30' },
  datumErsteVeroeffentlichung: '2025-02-10',
  aenderungsdatum: '2026-11-30T11:31:53.586',
  stellenlokationen: [
    {
      adresse: {
        strasse: 'Frankfurter Allee',
        hausnummer: '73',
        plz: '10247',
        ort: 'Berlin',
        region: 'BERLIN',
        land: 'DEUTSCHLAND',
      },
      breite: 52.51442479700006,
      laenge: 13.46545199500008,
    },
  ],
  entfernung: 3,
};

export const mockRawJobDetails: RawJobDetails = {
  ...mockRawJobSearchResultItem,
  stellenangebotsBeschreibung: 'Lehrauftrag auf freiberuflicher Basis...',
  istBetreut: false,
  allianzpartnerName: 'arbeitsagentur.de',
  allianzpartnerUrl: 'http://www.arbeitsagentur.de',
};

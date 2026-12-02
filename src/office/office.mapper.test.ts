import { describe, expect, test } from 'vitest';
import { OfficeMapper } from './office.mapper.js';
import { mockRawJobcenter, mockRawOffice } from './office.mocks.js';
import type { RawOfficeSearchResponse } from './office.types.js';

describe('OfficeMapper', () => {
  describe('toQueryParams', () => {
    test('sends a digits-only query as plz', () => {
      expect(OfficeMapper.toQueryParams('26122', 5)).toEqual({ plz: '26122', maxErgebnisse: 5 });
    });

    test('sends a non-numeric query as ort', () => {
      expect(OfficeMapper.toQueryParams('Berlin')).toEqual({
        ort: 'Berlin',
        maxErgebnisse: undefined,
      });
    });

    test('trims whitespace before checking for a postcode', () => {
      expect(OfficeMapper.toQueryParams(' 26122 ')).toEqual({
        plz: '26122',
        maxErgebnisse: undefined,
      });
    });
  });

  describe('fromApiSearchResponse', () => {
    test('maps every result when no kinds filter is given', () => {
      const raw: RawOfficeSearchResponse = {
        ergebnisse: [mockRawOffice, mockRawJobcenter],
        gesamttreffer: 2,
      };

      const result = OfficeMapper.fromApiSearchResponse(raw);

      expect(result).toHaveLength(2);
      expect(result[0]?.kind).toBe('Arbeitsagenturen');
    });

    test('filters results to the requested kinds', () => {
      const raw: RawOfficeSearchResponse = {
        ergebnisse: [mockRawOffice, mockRawJobcenter],
        gesamttreffer: 2,
      };

      const result = OfficeMapper.fromApiSearchResponse(raw, ['Jobcenter']);

      expect(result).toEqual([
        {
          id: '26106',
          kind: 'Jobcenter',
          locationType: 'Hauptsitz',
          title: 'Jobcenter Oldenburg',
          url: 'https://www.arbeitsagentur.de/vor-ort/jobcenter/jobcenter-oldenburg-oldenburg.html',
          address: { street: 'Stau 70', postcode: '26122', city: 'Oldenburg' },
        },
      ]);
    });
  });
});

import { beforeEach, describe, expect, test, vi } from 'vitest';
import { OfficeFinderService } from './office.service.js';
import { mockAxios, mockRawJobcenter, mockRawOffice } from './office.mocks.js';
import type { RawOfficeSearchResponse } from './office.types.js';

describe('OfficeFinderService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('findOffices', () => {
    test('calls the dvosuche endpoint with the API key header and mapped query params', async () => {
      const raw: RawOfficeSearchResponse = { ergebnisse: [mockRawOffice], gesamttreffer: 1 };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = OfficeFinderService.createInstance(mockAxios);

      const result = await service.findOffices('26122');

      expect(mockAxios.get).toHaveBeenCalledWith(
        'https://rest.arbeitsagentur.de/portal/dvosuche/pc/v1/portalsearch',
        expect.objectContaining({
          headers: { 'X-API-Key': 'portal_portalsuche' },
          params: { plz: '26122', maxErgebnisse: undefined },
        }),
      );
      expect(result).toHaveLength(1);
    });

    test('filters by kind when kinds is given', async () => {
      const raw: RawOfficeSearchResponse = {
        ergebnisse: [mockRawOffice, mockRawJobcenter],
        gesamttreffer: 2,
      };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = OfficeFinderService.createInstance(mockAxios);

      const result = await service.findOffices('Oldenburg', ['Jobcenter']);

      expect(result).toEqual([
        expect.objectContaining({ kind: 'Jobcenter', title: 'Jobcenter Oldenburg' }),
      ]);
    });
  });

  describe('findOfficesOrFail', () => {
    test('returns the result when findOffices succeeds', async () => {
      const raw: RawOfficeSearchResponse = { ergebnisse: [mockRawOffice], gesamttreffer: 1 };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = OfficeFinderService.createInstance(mockAxios);

      await expect(service.findOfficesOrFail('26122')).resolves.toHaveLength(1);
    });

    test('throws when findOffices resolves to undefined', async () => {
      const service = OfficeFinderService.createInstance(mockAxios);
      vi.spyOn(service, 'findOffices').mockResolvedValueOnce(undefined);

      await expect(service.findOfficesOrFail('26122')).rejects.toThrow(
        'Failed to find offices for "26122": No response',
      );
    });
  });
});

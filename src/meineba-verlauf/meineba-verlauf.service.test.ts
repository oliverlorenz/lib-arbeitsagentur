import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaVerlaufService } from './meineba-verlauf.service.js';
import {
  mockAxios,
  mockVerlaufConfig,
  mockVerlaufEntry,
  mockVerlaufEntryDetail,
} from './meineba-verlauf.mocks.js';

describe('MeineBaVerlaufService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('listVerlauf', () => {
    test('lists verlauf entries without a filter', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockVerlaufEntry] });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      const result = await service.listVerlauf();

      expect(mockAxios.get).toHaveBeenCalledWith(mockVerlaufConfig.listEndpoint, {
        params: undefined,
      });
      expect(result).toEqual([mockVerlaufEntry]);
    });

    test('passes the filter through when given', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [] });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      await service.listVerlauf({ limit: 10, before: '2026-01-01', search: 'Bescheid' });

      expect(mockAxios.get).toHaveBeenCalledWith(mockVerlaufConfig.listEndpoint, {
        params: { limit: 10, before: '2026-01-01', search: 'Bescheid' },
      });
    });
  });

  describe('getVerlaufEintrag', () => {
    test('returns the entry detail', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockVerlaufEntryDetail });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      const result = await service.getVerlaufEintrag('entry-1');

      expect(mockAxios.get).toHaveBeenCalledWith(`${mockVerlaufConfig.entryEndpoint}/entry-1`);
      expect(result).toEqual(mockVerlaufEntryDetail);
    });

    test('returns undefined when the entry does not exist', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      await expect(service.getVerlaufEintrag('missing')).resolves.toBeUndefined();
    });
  });

  describe('getVerlaufEintragOrFail', () => {
    test('returns the result when getVerlaufEintrag succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockVerlaufEntryDetail });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      await expect(service.getVerlaufEintragOrFail('entry-1')).resolves.toEqual(
        mockVerlaufEntryDetail,
      );
    });

    test('throws when getVerlaufEintrag resolves to undefined', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaVerlaufService.createInstance(mockAxios, mockVerlaufConfig);

      await expect(service.getVerlaufEintragOrFail('missing')).rejects.toThrow(
        'Failed to get Verlauf entry missing: No response',
      );
    });
  });
});

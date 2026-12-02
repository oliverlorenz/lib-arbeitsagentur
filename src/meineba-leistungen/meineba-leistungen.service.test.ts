import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaLeistungenService } from './meineba-leistungen.service.js';
import { mockAxios, mockLeistungen, mockLeistungenConfig } from './meineba-leistungen.mocks.js';

describe('MeineBaLeistungenService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('getLeistungen', () => {
    test('returns the granted benefits and payments', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockLeistungen });
      const service = MeineBaLeistungenService.createInstance(mockAxios, mockLeistungenConfig);

      const result = await service.getLeistungen();

      expect(mockAxios.get).toHaveBeenCalledWith(mockLeistungenConfig.endpoint);
      expect(result).toEqual(mockLeistungen);
    });

    test('returns undefined when there is no response', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaLeistungenService.createInstance(mockAxios, mockLeistungenConfig);

      await expect(service.getLeistungen()).resolves.toBeUndefined();
    });
  });

  describe('getLeistungenOrFail', () => {
    test('returns the result when getLeistungen succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockLeistungen });
      const service = MeineBaLeistungenService.createInstance(mockAxios, mockLeistungenConfig);

      await expect(service.getLeistungenOrFail()).resolves.toEqual(mockLeistungen);
    });

    test('throws when getLeistungen resolves to undefined', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaLeistungenService.createInstance(mockAxios, mockLeistungenConfig);

      await expect(service.getLeistungenOrFail()).rejects.toThrow(
        'Failed to get Leistungen: No response',
      );
    });
  });
});

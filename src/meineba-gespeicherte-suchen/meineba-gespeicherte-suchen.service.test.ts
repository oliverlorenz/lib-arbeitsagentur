import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaGespeicherteSuchenService } from './meineba-gespeicherte-suchen.service.js';
import {
  mockAxios,
  mockGespeicherteSuche,
  mockGespeicherteSuchenConfig,
} from './meineba-gespeicherte-suchen.mocks.js';

describe('MeineBaGespeicherteSuchenService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('getGespeicherteSuchen', () => {
    test('returns the saved searches', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockGespeicherteSuche] });
      const service = MeineBaGespeicherteSuchenService.createInstance(
        mockAxios,
        mockGespeicherteSuchenConfig,
      );

      const result = await service.getGespeicherteSuchen();

      expect(mockAxios.get).toHaveBeenCalledWith(mockGespeicherteSuchenConfig.endpoint);
      expect(result).toEqual([mockGespeicherteSuche]);
    });
  });
});

import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaAntraegeService } from './meineba-antraege.service.js';
import {
  mockAntraegeConfig,
  mockAntragDetail,
  mockAntragSummary,
  mockAxios,
} from './meineba-antraege.mocks.js';

describe('MeineBaAntraegeService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('listAntraege', () => {
    test('lists antraege without a limit', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockAntragSummary] });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      const result = await service.listAntraege();

      expect(mockAxios.get).toHaveBeenCalledWith(mockAntraegeConfig.listEndpoint, {
        params: undefined,
      });
      expect(result).toEqual([mockAntragSummary]);
    });

    test('passes the limit through when given', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [] });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      await service.listAntraege(5);

      expect(mockAxios.get).toHaveBeenCalledWith(mockAntraegeConfig.listEndpoint, {
        params: { limit: 5 },
      });
    });
  });

  describe('getAntrag', () => {
    test('returns the antrag detail', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockAntragDetail });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      const result = await service.getAntrag('v1', 'vorgang-1');

      expect(mockAxios.get).toHaveBeenCalledWith(mockAntraegeConfig.detailEndpoint, {
        params: { aueVersion: 'v1', vorgangsId: 'vorgang-1' },
      });
      expect(result).toEqual(mockAntragDetail);
    });

    test('returns undefined when the antrag does not exist', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      await expect(service.getAntrag('v1', 'missing')).resolves.toBeUndefined();
    });
  });

  describe('getAntragOrFail', () => {
    test('returns the result when getAntrag succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockAntragDetail });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      await expect(service.getAntragOrFail('v1', 'vorgang-1')).resolves.toEqual(mockAntragDetail);
    });

    test('throws when getAntrag resolves to undefined', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaAntraegeService.createInstance(mockAxios, mockAntraegeConfig);

      await expect(service.getAntragOrFail('v1', 'missing')).rejects.toThrow(
        'Failed to get Antrag missing: No response',
      );
    });
  });
});

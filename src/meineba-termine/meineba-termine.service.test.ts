import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaTermineService } from './meineba-termine.service.js';
import { mockAxios, mockTermin, mockTermineConfig } from './meineba-termine.mocks.js';

describe('MeineBaTermineService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('listTermine', () => {
    test('lists termine without the now filter', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockTermin] });
      const service = MeineBaTermineService.createInstance(mockAxios, mockTermineConfig);

      const result = await service.listTermine();

      expect(mockAxios.get).toHaveBeenCalledWith(mockTermineConfig.listEndpoint, {
        params: undefined,
      });
      expect(result).toEqual([mockTermin]);
    });

    test('passes the now filter through when given', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [] });
      const service = MeineBaTermineService.createInstance(mockAxios, mockTermineConfig);

      await service.listTermine(true);

      expect(mockAxios.get).toHaveBeenCalledWith(mockTermineConfig.listEndpoint, {
        params: { now: true },
      });
    });
  });
});

import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaMerklisteService } from './meineba-merkliste.service.js';
import { mockAxios, mockMerklisteConfig, mockMerklisteEntry } from './meineba-merkliste.mocks.js';

describe('MeineBaMerklisteService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('getMerkliste', () => {
    test('returns the watch list', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockMerklisteEntry] });
      const service = MeineBaMerklisteService.createInstance(mockAxios, mockMerklisteConfig);

      const result = await service.getMerkliste();

      expect(mockAxios.get).toHaveBeenCalledWith(mockMerklisteConfig.listEndpoint);
      expect(result).toEqual([mockMerklisteEntry]);
    });
  });

  describe('setMerkliste', () => {
    test('adds a job with a note and status', async () => {
      mockAxios.post.mockResolvedValueOnce({ data: mockMerklisteEntry });
      const service = MeineBaMerklisteService.createInstance(mockAxios, mockMerklisteConfig);

      const result = await service.setMerkliste(
        mockMerklisteEntry.referenceNumber,
        'Klingt interessant, Gehalt klären.',
        'BEWORBEN',
      );

      expect(mockAxios.post).toHaveBeenCalledWith(mockMerklisteConfig.setEndpoint, {
        referenceNumber: mockMerklisteEntry.referenceNumber,
        note: 'Klingt interessant, Gehalt klären.',
        status: 'BEWORBEN',
      });
      expect(result).toEqual(mockMerklisteEntry);
    });

    test('adds a job without a note or status', async () => {
      mockAxios.post.mockResolvedValueOnce({ data: mockMerklisteEntry });
      const service = MeineBaMerklisteService.createInstance(mockAxios, mockMerklisteConfig);

      await service.setMerkliste(mockMerklisteEntry.referenceNumber);

      expect(mockAxios.post).toHaveBeenCalledWith(mockMerklisteConfig.setEndpoint, {
        referenceNumber: mockMerklisteEntry.referenceNumber,
        note: undefined,
        status: undefined,
      });
    });
  });

  describe('removeFromMerkliste', () => {
    test('removes a job from the watch list', async () => {
      mockAxios.delete.mockResolvedValueOnce({ data: undefined });
      const service = MeineBaMerklisteService.createInstance(mockAxios, mockMerklisteConfig);

      await service.removeFromMerkliste(mockMerklisteEntry.referenceNumber);

      expect(mockAxios.delete).toHaveBeenCalledWith(
        `${mockMerklisteConfig.removeEndpoint}/${mockMerklisteEntry.referenceNumber}`,
      );
    });
  });
});

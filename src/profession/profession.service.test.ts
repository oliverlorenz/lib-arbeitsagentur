import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ProfessionService } from './profession.service.js';
import { mockAxios, mockRawBerufDetail, mockRawBerufSearchItem } from './profession.mocks.js';
import type { RawBerufSearchResponse } from './profession.types.js';

describe('ProfessionService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('searchProfessions', () => {
    test('calls the BERUFENET list endpoint with the API key header and mapped query params', async () => {
      const raw: RawBerufSearchResponse = {
        _embedded: { berufSucheList: [mockRawBerufSearchItem] },
      };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = ProfessionService.createInstance(mockAxios);

      const result = await service.searchProfessions('Informatiker', 5);

      expect(mockAxios.get).toHaveBeenCalledWith(
        'https://rest.arbeitsagentur.de/infosysbub/bnet/pc/v1/berufe',
        expect.objectContaining({
          headers: { 'X-API-KEY': 'infosysbub-berufenet' },
          params: { suchwoerter: 'Informatiker', size: 5 },
        }),
      );
      expect(result).toEqual([{ id: 58689, title: 'Bioinformatiker/in' }]);
    });
  });

  describe('searchProfessionsOrFail', () => {
    test('returns the result when searchProfessions succeeds', async () => {
      const raw: RawBerufSearchResponse = {
        _embedded: { berufSucheList: [mockRawBerufSearchItem] },
      };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = ProfessionService.createInstance(mockAxios);

      await expect(service.searchProfessionsOrFail('Informatiker')).resolves.toEqual([
        { id: 58689, title: 'Bioinformatiker/in' },
      ]);
    });

    test('throws when searchProfessions resolves to undefined', async () => {
      const service = ProfessionService.createInstance(mockAxios);
      vi.spyOn(service, 'searchProfessions').mockResolvedValueOnce(undefined);

      await expect(service.searchProfessionsOrFail('Informatiker')).rejects.toThrow(
        'Failed to search professions for "Informatiker": No response',
      );
    });
  });

  describe('getProfession', () => {
    test('calls the BERUFENET detail endpoint and maps the first array element', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockRawBerufDetail] });
      const service = ProfessionService.createInstance(mockAxios);

      const result = await service.getProfession('58689');

      expect(mockAxios.get).toHaveBeenCalledWith(
        'https://rest.arbeitsagentur.de/infosysbub/bnet/pc/v1/berufe/58689',
        expect.objectContaining({ headers: { 'X-API-KEY': 'infosysbub-berufenet' } }),
      );
      expect(result?.title).toBe('Bioinformatiker/Bioinformatikerin');
    });

    test('returns undefined when the response array is empty', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [] });
      const service = ProfessionService.createInstance(mockAxios);

      await expect(service.getProfession('58689')).resolves.toBeUndefined();
    });
  });

  describe('getProfessionOrFail', () => {
    test('returns the result when getProfession succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockRawBerufDetail] });
      const service = ProfessionService.createInstance(mockAxios);

      await expect(service.getProfessionOrFail('58689')).resolves.toMatchObject({
        title: 'Bioinformatiker/Bioinformatikerin',
      });
    });

    test('throws when getProfession resolves to undefined', async () => {
      const service = ProfessionService.createInstance(mockAxios);
      vi.spyOn(service, 'getProfession').mockResolvedValueOnce(undefined);

      await expect(service.getProfessionOrFail('58689')).rejects.toThrow(
        'Failed to get profession 58689: No response',
      );
    });
  });
});

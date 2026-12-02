import { beforeEach, describe, expect, test, vi } from 'vitest';
import { JobSearchService } from './job-search.service.js';
import { mockAxios, mockRawJobDetails, mockRawJobSearchResultItem } from './job-search.mocks.js';
import type { RawJobSearchResponse } from './job-search.types.js';

describe('JobSearchService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('searchJobs', () => {
    test('calls the Jobbörse search endpoint with the API key header and mapped query params', async () => {
      const raw: RawJobSearchResponse = {
        ergebnisliste: [mockRawJobSearchResultItem],
        maxErgebnisse: 1,
        page: 1,
        size: 25,
      };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = JobSearchService.createInstance(mockAxios);

      const result = await service.searchJobs({ what: 'Entwickler', where: 'Berlin' });

      expect(mockAxios.get).toHaveBeenCalledWith(
        'https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs',
        expect.objectContaining({
          headers: { 'X-API-Key': 'jobboerse-jobsuche' },
          params: expect.objectContaining({ was: 'Entwickler', wo: 'Berlin' }),
        }),
      );
      expect(result?.results).toHaveLength(1);
    });

    test('defaults to an empty params object', async () => {
      const raw: RawJobSearchResponse = { ergebnisliste: [], maxErgebnisse: 0, page: 1, size: 25 };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = JobSearchService.createInstance(mockAxios);

      const result = await service.searchJobs();

      expect(result?.results).toEqual([]);
    });
  });

  describe('searchJobsOrFail', () => {
    test('returns the result when searchJobs succeeds', async () => {
      const raw: RawJobSearchResponse = { ergebnisliste: [], maxErgebnisse: 0, page: 1, size: 25 };
      mockAxios.get.mockResolvedValueOnce({ data: raw });
      const service = JobSearchService.createInstance(mockAxios);

      await expect(service.searchJobsOrFail()).resolves.toEqual({
        results: [],
        maxResults: 0,
        page: 1,
        size: 25,
      });
    });

    test('throws when searchJobs resolves to undefined', async () => {
      const service = JobSearchService.createInstance(mockAxios);
      vi.spyOn(service, 'searchJobs').mockResolvedValueOnce(undefined);

      await expect(service.searchJobsOrFail()).rejects.toThrow(
        'Failed to search jobs: No response',
      );
    });
  });

  describe('getJob', () => {
    test('base64-encodes the reference number into the job details path', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockRawJobDetails });
      const service = JobSearchService.createInstance(mockAxios);

      const result = await service.getJob('10001-1002716922-S');

      expect(mockAxios.get).toHaveBeenCalledWith(
        'https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/MTAwMDEtMTAwMjcxNjkyMi1T',
        expect.objectContaining({ headers: { 'X-API-Key': 'jobboerse-jobsuche' } }),
      );
      expect(result?.title).toBe('Programmierung mit Python');
    });
  });

  describe('getJobOrFail', () => {
    test('returns the result when getJob succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockRawJobDetails });
      const service = JobSearchService.createInstance(mockAxios);

      await expect(service.getJobOrFail('10001-1002716922-S')).resolves.toMatchObject({
        title: 'Programmierung mit Python',
      });
    });

    test('throws when getJob resolves to undefined', async () => {
      const service = JobSearchService.createInstance(mockAxios);
      vi.spyOn(service, 'getJob').mockResolvedValueOnce(undefined);

      await expect(service.getJobOrFail('10001-1002716922-S')).rejects.toThrow(
        'Failed to get job 10001-1002716922-S: No response',
      );
    });
  });
});

import { describe, expect, test } from 'vitest';
import { JobSearchMapper } from './job-search.mapper.js';
import { mockRawJobDetails, mockRawJobSearchResultItem } from './job-search.mocks.js';
import type { RawJobSearchResponse } from './job-search.types.js';

describe('JobSearchMapper', () => {
  describe('toQueryParams', () => {
    test('maps every friendly param to its raw query param name', () => {
      const result = JobSearchMapper.toQueryParams({
        what: 'Entwickler',
        where: 'Berlin',
        occupationalField: 'Informatik',
        employer: 'Deutsche Bahn AG',
        radiusKm: 25,
        publishedSinceDays: 7,
        includeTempAgencies: false,
        includePrivateAgencies: false,
        offerTypes: ['arbeit', 'praktikum'],
        contractDuration: ['befristet', 'unbefristet', 'keine-angabe'],
        workingTime: ['vollzeit', 'minijob'],
        disabilitySuitable: true,
        page: 2,
        size: 50,
      });

      expect(result).toEqual({
        was: 'Entwickler',
        wo: 'Berlin',
        berufsfeld: 'Informatik',
        arbeitgeber: 'Deutsche Bahn AG',
        umkreis: 25,
        veroeffentlichtseit: 7,
        zeitarbeit: false,
        pav: false,
        angebotsart: '1;34',
        befristung: '1;2;3',
        arbeitszeit: 'vz;mj',
        behinderung: true,
        page: 2,
        size: 50,
      });
    });

    test('omits enum fields entirely when not provided', () => {
      const result = JobSearchMapper.toQueryParams({ what: 'Entwickler' });

      expect(result.angebotsart).toBeUndefined();
      expect(result.befristung).toBeUndefined();
      expect(result.arbeitszeit).toBeUndefined();
    });
  });

  describe('fromApiSearchResponse', () => {
    test('maps the raw search response, including nested results', () => {
      const raw: RawJobSearchResponse = {
        ergebnisliste: [mockRawJobSearchResultItem],
        maxErgebnisse: 10,
        page: 1,
        size: 25,
      };

      const result = JobSearchMapper.fromApiSearchResponse(raw);

      expect(result.maxResults).toBe(10);
      expect(result.page).toBe(1);
      expect(result.size).toBe(25);
      expect(result.results).toHaveLength(1);
      expect(result.results[0]?.referenceNumber).toBe('10000-1183300826-S');
    });
  });

  describe('fromApiSearchResultItem', () => {
    test('maps a result item including its workplaces and distance', () => {
      const result = JobSearchMapper.fromApiSearchResultItem(mockRawJobSearchResultItem);

      expect(result.title).toBe('Programmierung mit Python');
      expect(result.employer).toBe('alfatraining Bildungszentrum GmbH');
      expect(result.distanceKm).toBe(3);
      expect(result.workplaces).toHaveLength(1);
      expect(result.workplaces?.[0]?.city).toBe('Berlin');
      expect(result.workplaces?.[0]?.latitude).toBeCloseTo(52.5144, 3);
    });

    test('leaves workplaces undefined when the raw item has none', () => {
      const result = JobSearchMapper.fromApiSearchResultItem({
        ...mockRawJobSearchResultItem,
        stellenlokationen: undefined,
      });

      expect(result.workplaces).toBeUndefined();
    });
  });

  describe('fromApiJobDetails', () => {
    test('maps a full job details response', () => {
      const result = JobSearchMapper.fromApiJobDetails(mockRawJobDetails);

      expect(result.title).toBe('Programmierung mit Python');
      expect(result.description).toBe('Lehrauftrag auf freiberuflicher Basis...');
      expect(result.supervised).toBe(false);
      expect(result.partnerName).toBe('arbeitsagentur.de');
      expect(result.workplaces).toHaveLength(1);
    });
  });
});

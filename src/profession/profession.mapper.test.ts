import { describe, expect, test } from 'vitest';
import { ProfessionMapper } from './profession.mapper.js';
import { mockRawBerufDetail, mockRawBerufSearchItem } from './profession.mocks.js';
import type { RawBerufSearchResponse } from './profession.types.js';

describe('ProfessionMapper', () => {
  describe('toSearchQueryParams', () => {
    test('maps query and size to the raw query param names', () => {
      expect(ProfessionMapper.toSearchQueryParams('Informatiker', 5)).toEqual({
        suchwoerter: 'Informatiker',
        size: 5,
      });
    });

    test('leaves size undefined when not provided', () => {
      expect(ProfessionMapper.toSearchQueryParams('Informatiker').size).toBeUndefined();
    });
  });

  describe('fromApiSearchResponse', () => {
    test('maps embedded search results', () => {
      const raw: RawBerufSearchResponse = {
        _embedded: { berufSucheList: [mockRawBerufSearchItem] },
      };

      expect(ProfessionMapper.fromApiSearchResponse(raw)).toEqual([
        { id: 58689, title: 'Bioinformatiker/in' },
      ]);
    });

    test('returns an empty array when _embedded is missing', () => {
      expect(ProfessionMapper.fromApiSearchResponse({})).toEqual([]);
    });
  });

  describe('fromApiDetail', () => {
    test('maps the full profile with all sections when none are requested', () => {
      const result = ProfessionMapper.fromApiDetail(mockRawBerufDetail);

      expect(result.id).toBe(58689);
      expect(result.code).toBe('B 43134-11400');
      expect(result.kldbCode).toBe('B 43134');
      expect(result.title).toBe('Bioinformatiker/Bioinformatikerin');
      expect(result.taskFields).toEqual([{ id: 94542, title: 'Softwareentwicklung' }]);
      expect(result.sections).toHaveLength(3);
    });

    test('filters sections to the requested ids', () => {
      const result = ProfessionMapper.fromApiDetail(mockRawBerufDetail, ['b50-0']);

      expect(result.sections).toEqual([
        { id: 'b50-0', heading: 'Verdienst/Einkommen', contentHtml: '<p>...</p>' },
      ]);
    });
  });
});

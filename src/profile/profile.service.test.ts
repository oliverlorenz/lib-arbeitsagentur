import { describe, expect, test } from 'vitest';
import { ProfileService } from './profile.service.js';
import { mockProfile } from './profile.mocks.js';

describe('ProfileService', () => {
  describe('applyUpdate', () => {
    test('merges the patch onto the current profile', () => {
      const result = ProfileService.applyUpdate(mockProfile, { counselor: 'Herr Meier' });

      expect(result).toEqual({ ...mockProfile, counselor: 'Herr Meier' });
    });

    test('leaves fields not present in the patch untouched', () => {
      const result = ProfileService.applyUpdate(mockProfile, {});

      expect(result).toEqual(mockProfile);
    });

    test('clears a field when the patch explicitly sets it to undefined', () => {
      const result = ProfileService.applyUpdate(mockProfile, { counselor: undefined });

      expect(result.counselor).toBeUndefined();
    });

    test('does not mutate the current profile', () => {
      const current = { ...mockProfile };
      ProfileService.applyUpdate(current, { name: 'Changed' });

      expect(current).toEqual(mockProfile);
    });
  });
});

import type { Profile } from '../profile/index.js';
import type { WiderspruchParams } from './letter.types.js';

export const mockProfile: Profile = {
  name: 'Max Mustermann',
  address: 'Musterstraße 1, 12345 Musterstadt',
  kundennummer: '123A456789',
};

export const mockWiderspruchParams: WiderspruchParams = {
  decisionDate: '2026-04-01',
  decisionSubject: 'Bewilligungsbescheid ALG I',
};

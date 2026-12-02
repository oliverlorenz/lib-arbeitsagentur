import type { CorrespondenceEntry } from './correspondence.types.js';

export const mockIncomingBescheid: CorrespondenceEntry = {
  id: 'cor-1',
  date: '2026-04-01',
  direction: 'eingehend',
  kind: 'bescheid',
  subject: 'Bewilligungsbescheid ALG I',
  objectionDeadline: '2026-05-07',
};

export const mockOutgoingLetter: CorrespondenceEntry = {
  id: 'cor-2',
  date: '2026-04-10',
  direction: 'ausgehend',
  kind: 'schreiben',
  subject: 'Änderung der Bankverbindung',
};

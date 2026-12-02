import type { Bundesland, DeliveryMethod } from '../deadline/index.js';

export type CorrespondenceDirection = 'eingehend' | 'ausgehend';

export type CorrespondenceKind = 'bescheid' | 'schreiben' | 'email' | 'telefonat' | 'sonstiges';

export type CorrespondenceEntry = {
  id: string;
  date: string;
  direction: CorrespondenceDirection;
  kind: CorrespondenceKind;
  subject: string;
  notes?: string;
  summary?: string;
  objectionDeadline?: string;
};

export type NewCorrespondence = Omit<CorrespondenceEntry, 'id' | 'objectionDeadline'> & {
  delivery?: DeliveryMethod;
  state?: Bundesland;
  receivedOn?: string;
};

export type CorrespondenceFilter = {
  kind?: CorrespondenceKind;
  direction?: CorrespondenceDirection;
  since?: string;
  until?: string;
  limit?: number;
};

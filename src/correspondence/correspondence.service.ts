import { DeadlineService } from '../deadline/index.js';
import type {
  CorrespondenceEntry,
  CorrespondenceFilter,
  NewCorrespondence,
} from './correspondence.types.js';

export class CorrespondenceService {
  public static create(input: NewCorrespondence): CorrespondenceEntry {
    const { delivery, state, receivedOn, ...entry } = input;

    const objectionDeadline =
      entry.kind === 'bescheid' && entry.direction === 'eingehend'
        ? DeadlineService.objectionDeadline({ letterDate: entry.date, receivedOn, delivery, state })
            .deadline
        : undefined;

    return { ...entry, id: crypto.randomUUID(), objectionDeadline };
  }

  public static filter(
    entries: CorrespondenceEntry[],
    filter: CorrespondenceFilter = {},
  ): CorrespondenceEntry[] {
    const filtered = entries
      .filter((entry) => filter.kind === undefined || entry.kind === filter.kind)
      .filter((entry) => filter.direction === undefined || entry.direction === filter.direction)
      .filter((entry) => filter.since === undefined || entry.date >= filter.since)
      .filter((entry) => filter.until === undefined || entry.date <= filter.until)
      .sort((a, b) => b.date.localeCompare(a.date));

    return filter.limit === undefined ? filtered : filtered.slice(0, filter.limit);
  }

  public static applyUpdate(
    entry: CorrespondenceEntry,
    patch: Partial<CorrespondenceEntry>,
  ): CorrespondenceEntry {
    return { ...entry, ...patch };
  }
}

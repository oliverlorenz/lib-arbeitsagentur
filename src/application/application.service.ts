import type { Application, ApplicationFilter, NewApplication } from './application.types.js';

export class ApplicationService {
  public static create(input: NewApplication): Application {
    return {
      ...input,
      id: crypto.randomUUID(),
      createdAt: input.createdAt ?? new Date().toISOString(),
    };
  }

  public static filter(applications: Application[], filter: ApplicationFilter): Application[] {
    const filtered = applications
      .filter((application) => filter.source === undefined || application.source === filter.source)
      .filter((application) => filter.status === undefined || application.status === filter.status)
      .filter((application) => filter.since === undefined || application.createdAt >= filter.since)
      .filter((application) => filter.until === undefined || application.createdAt <= filter.until)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return filter.limit === undefined ? filtered : filtered.slice(0, filter.limit);
  }

  public static applyUpdate(application: Application, patch: Partial<Application>): Application {
    return { ...application, ...patch };
  }
}

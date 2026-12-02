import type { Application } from '../application/index.js';
import type { CorrespondenceEntry } from '../correspondence/index.js';
import type { OverviewInput, Overview, ProofOfApplicationsFormat } from './overview.types.js';

type DeadlineEntry = CorrespondenceEntry & { objectionDeadline: string };

const PROOF_COLUMNS = ['Datum', 'Quelle', 'Kanal', 'Status', 'Notizen'] as const;

export class CaseFileOverviewService {
  public static buildOverview(input: OverviewInput, horizonDays = 14): Overview {
    const now = new Date();
    const nowIso = now.toISOString();
    const today = nowIso.slice(0, 10);

    const horizonDate = new Date(now);
    horizonDate.setUTCDate(horizonDate.getUTCDate() + horizonDays);
    const horizonIso = horizonDate.toISOString();

    const urgentDate = new Date(now);
    urgentDate.setUTCDate(urgentDate.getUTCDate() + 3);
    const urgentIso = urgentDate.toISOString();
    const urgentDateOnly = urgentIso.slice(0, 10);

    const upcomingAppointments = input.appointments
      .filter((appointment) => appointment.status === 'planned')
      .filter((appointment) => appointment.startsAt >= nowIso && appointment.startsAt <= horizonIso)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

    const openDeadlines = input.correspondence
      .filter(
        (entry): entry is DeadlineEntry =>
          entry.objectionDeadline !== undefined && entry.objectionDeadline >= today,
      )
      .sort((a, b) => a.objectionDeadline.localeCompare(b.objectionDeadline));

    const alerts: string[] = [];

    const overdueTasks = input.tasks.filter(
      (task) => !task.done && task.due !== undefined && task.due < today,
    );
    if (overdueTasks.length > 0) {
      alerts.push(`${overdueTasks.length} überfällige Aufgabe(n)`);
    }

    const urgentDeadlines = openDeadlines.filter(
      (entry) => entry.objectionDeadline <= urgentDateOnly,
    );
    if (urgentDeadlines.length > 0) {
      alerts.push(
        `${urgentDeadlines.length} Widerspruchsfrist(en) laufen innerhalb von 3 Tagen ab`,
      );
    }

    const imminentAppointments = upcomingAppointments.filter(
      (appointment) => appointment.startsAt <= urgentIso,
    );
    if (imminentAppointments.length > 0) {
      alerts.push(`${imminentAppointments.length} Termin(e) innerhalb von 3 Tagen`);
    }

    return {
      alerts,
      upcomingAppointments,
      openDeadlines,
      applicationCount: input.applications.length,
    };
  }

  public static formatProofOfApplications(
    applications: Application[],
    since: string,
    until: string,
    format: ProofOfApplicationsFormat = 'markdown',
  ): string {
    const filtered = applications
      .filter((application) => application.createdAt >= since && application.createdAt <= until)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    return format === 'csv'
      ? CaseFileOverviewService.toCsv(filtered)
      : CaseFileOverviewService.toMarkdown(filtered);
  }

  private static toMarkdown(applications: Application[]): string {
    const header = `| ${PROOF_COLUMNS.join(' | ')} |`;
    const separator = `| ${PROOF_COLUMNS.map(() => '---').join(' | ')} |`;
    const rows = applications.map(
      (application) =>
        `| ${application.createdAt.slice(0, 10)} | ${application.source ?? ''} | ${application.channel ?? ''} | ${application.status ?? ''} | ${application.notes ?? ''} |`,
    );
    return [header, separator, ...rows].join('\n');
  }

  private static toCsv(applications: Application[]): string {
    const header = PROOF_COLUMNS.join(',');
    const rows = applications.map((application) =>
      [
        application.createdAt.slice(0, 10),
        application.source ?? '',
        application.channel ?? '',
        application.status ?? '',
        application.notes ?? '',
      ]
        .map(CaseFileOverviewService.csvEscape)
        .join(','),
    );
    return [header, ...rows].join('\n');
  }

  private static csvEscape(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}

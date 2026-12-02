import { PublicHolidayService } from './holiday.service.js';
import type {
  BenefitDurationInput,
  BenefitDurationResult,
  Bundesland,
  DeadlineInput,
  DeadlineResult,
  ObjectionDeadlineInput,
  ObjectionDeadlineResult,
  RegistrationDeadlineInput,
  RegistrationDeadlines,
  RulesSummary,
} from './deadline.types.js';

const RULES: Map<string, RulesSummary> = new Map([
  [
    'meldepflicht',
    {
      topic: 'meldepflicht',
      summary:
        'Wer Leistungen bezieht, muss Einladungen der Agentur für Arbeit persönlich Folge leisten und Änderungen der persönlichen Verhältnisse unverzüglich mitteilen.',
      legalReferences: ['§ 309 SGB III', '§ 60 SGB I'],
    },
  ],
  [
    'eigenbemuehungen',
    {
      topic: 'eigenbemuehungen',
      summary:
        'Arbeitslose sind verpflichtet, sich aktiv und eigenverantwortlich um eine neue Beschäftigung zu bemühen; die Agentur für Arbeit kann dies in der Eingliederungsvereinbarung konkretisieren.',
      legalReferences: ['§ 2 Abs. 5 SGB III'],
    },
  ],
  [
    'sperrzeit',
    {
      topic: 'sperrzeit',
      summary:
        'Eine Sperrzeit (meist 12 Wochen ohne Leistung) kann u. a. bei einer Eigenkündigung ohne wichtigen Grund oder bei verspäteter Arbeitsuchendmeldung eintreten.',
      legalReferences: ['§ 159 SGB III'],
    },
  ],
]);

export class DeadlineService {
  public static calculateDeadline(input: DeadlineInput): DeadlineResult {
    const raw = DeadlineService.parseDate(input.start);
    if (input.months !== undefined) raw.setUTCMonth(raw.getUTCMonth() + input.months);
    if (input.weeks !== undefined) raw.setUTCDate(raw.getUTCDate() + input.weeks * 7);
    if (input.days !== undefined) raw.setUTCDate(raw.getUTCDate() + input.days);

    const { date, rolled } = DeadlineService.rollForwardToBusinessDay(raw, input.state);
    return { deadline: DeadlineService.toIsoDate(date), rolledForward: rolled };
  }

  public static objectionDeadline(input: ObjectionDeadlineInput): ObjectionDeadlineResult {
    const reasoning: string[] = [];
    let deemedReceived: Date;

    if (input.receivedOn !== undefined) {
      deemedReceived = DeadlineService.parseDate(input.receivedOn);
      reasoning.push(`Zugang nachweislich am ${input.receivedOn}.`);
    } else {
      if (input.letterDate === undefined) {
        throw new Error('objectionDeadline requires either letterDate or receivedOn');
      }
      const letterDate = DeadlineService.parseDate(input.letterDate);
      if (input.delivery === 'personal') {
        deemedReceived = letterDate;
        reasoning.push(`Persönliche Übergabe am ${input.letterDate} gilt als Zugangstag.`);
      } else {
        const raw = new Date(letterDate);
        raw.setUTCDate(raw.getUTCDate() + 4);
        const { date, rolled } = DeadlineService.rollForwardToBusinessDay(raw, input.state);
        deemedReceived = date;
        reasoning.push(
          `Bescheiddatum ${input.letterDate}: Zugang gilt am 4. Tag danach als bekanntgegeben (§ 37 Abs. 2 SGB X, 4-Tage-Regel seit 01.01.2025).`,
        );
        if (rolled) {
          reasoning.push(
            'Der 4. Tag fiel auf einen Sonntag, Feiertag oder Samstag; Zugang auf den nächsten Werktag verschoben.',
          );
        }
      }
    }

    const rawDeadline = new Date(deemedReceived);
    rawDeadline.setUTCMonth(rawDeadline.getUTCMonth() + 1);
    const { date: deadline, rolled: deadlineRolled } = DeadlineService.rollForwardToBusinessDay(
      rawDeadline,
      input.state,
    );
    reasoning.push('Widerspruchsfrist beträgt einen Monat ab Zugang (§ 84 SGG).');
    if (deadlineRolled) {
      reasoning.push(
        'Fristende fiel auf einen Sonntag, Feiertag oder Samstag; auf den nächsten Werktag verschoben.',
      );
    }

    return {
      deemedReceivedOn: DeadlineService.toIsoDate(deemedReceived),
      deadline: DeadlineService.toIsoDate(deadline),
      reasoning,
    };
  }

  public static registrationDeadlines(input: RegistrationDeadlineInput): RegistrationDeadlines {
    const learnedOn = DeadlineService.parseDate(input.learnedOn);

    let jobSeekerRegistrationDeadline: Date;
    let jobSeekerRegistrationReason: string;

    if (input.employmentEnd !== undefined) {
      const employmentEnd = DeadlineService.parseDate(input.employmentEnd);
      const threeMonthsBefore = new Date(employmentEnd);
      threeMonthsBefore.setUTCMonth(threeMonthsBefore.getUTCMonth() - 3);

      if (learnedOn <= threeMonthsBefore) {
        jobSeekerRegistrationDeadline = threeMonthsBefore;
        jobSeekerRegistrationReason =
          'Spätestens 3 Monate vor Beendigung des Beschäftigungsverhältnisses (§ 38 Abs. 1 SGB III).';
      } else {
        jobSeekerRegistrationDeadline = new Date(learnedOn);
        jobSeekerRegistrationDeadline.setUTCDate(jobSeekerRegistrationDeadline.getUTCDate() + 3);
        jobSeekerRegistrationReason =
          'Innerhalb von 3 Tagen nach Kenntnis der Beendigung, da zu diesem Zeitpunkt weniger als 3 Monate bis zum Beschäftigungsende verbleiben (§ 38 Abs. 1 SGB III).';
      }
    } else {
      jobSeekerRegistrationDeadline = new Date(learnedOn);
      jobSeekerRegistrationDeadline.setUTCDate(jobSeekerRegistrationDeadline.getUTCDate() + 3);
      jobSeekerRegistrationReason =
        'Ohne bekanntes Beendigungsdatum: innerhalb von 3 Tagen nach Kenntnis angenommen (§ 38 Abs. 1 SGB III) — bitte verifizieren, sobald das Beendigungsdatum feststeht.';
    }

    return {
      jobSeekerRegistrationDeadline: DeadlineService.toIsoDate(jobSeekerRegistrationDeadline),
      jobSeekerRegistrationReason,
      unemploymentRegistrationDeadline: input.employmentEnd,
      unemploymentRegistrationReason:
        'Persönlich oder elektronisch spätestens am ersten Tag der Arbeitslosigkeit melden (§ 141 SGB III); die genauen Mechanik-Details sind ein TODO zur Verifikation.',
    };
  }

  public static unemploymentBenefitDuration(input: BenefitDurationInput): BenefitDurationResult {
    const months = input.monthsInsuredLast5Years;
    if (months < 12) {
      return {
        durationMonths: 0,
        ageBonusApplied: false,
        note: 'Mindestens 12 Monate Versicherungspflicht erforderlich (§ 142 SGB III).',
      };
    }

    const baseDuration = Math.min(12, Math.floor(months / 4) * 2);

    if (input.age >= 50) {
      return {
        durationMonths: baseDuration,
        ageBonusApplied: false,
        note: 'Ab 50 Jahren kann sich die Anspruchsdauer nach § 147 Abs. 2 SGB III verlängern — dieser Altersbonus ist hier nicht berechnet; bitte den aktuellen Gesetzestext prüfen.',
      };
    }

    return { durationMonths: baseDuration, ageBonusApplied: false };
  }

  public static rules(topic: string): RulesSummary | undefined {
    return RULES.get(topic);
  }

  private static rollForwardToBusinessDay(
    date: Date,
    state?: Bundesland,
  ): { date: Date; rolled: boolean } {
    const result = new Date(date);
    let rolled = false;
    while (DeadlineService.isWeekend(result) || PublicHolidayService.isHoliday(result, state)) {
      result.setUTCDate(result.getUTCDate() + 1);
      rolled = true;
    }
    return { date: result, rolled };
  }

  private static isWeekend(date: Date): boolean {
    const day = date.getUTCDay();
    return day === 0 || day === 6;
  }

  private static parseDate(value: string): Date {
    return new Date(`${value}T00:00:00.000Z`);
  }

  private static toIsoDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}

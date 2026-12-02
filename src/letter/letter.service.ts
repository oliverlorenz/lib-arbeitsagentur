import type { Profile } from '../profile/index.js';
import type {
  AkteneinsichtParams,
  ArbeitsunfaehigkeitParams,
  BildungsgutscheinParams,
  FreitextParams,
  LetterCommonParams,
  LetterKind,
  LetterParamsFor,
  OrtsabwesenheitParams,
  RueckmeldungVermittlungsvorschlagParams,
  TerminabsageParams,
  UeberpruefungsantragParams,
  VeraenderungsmitteilungParams,
  WiderspruchParams,
} from './letter.types.js';

type Content = { subject: string; body: string[] };

export class LetterDraftingService {
  public static draft<K extends LetterKind>(
    kind: K,
    params: LetterParamsFor<K>,
    profile?: Profile,
  ): string {
    const content = LetterDraftingService.buildContent(kind, params);
    return LetterDraftingService.assemble(content, params, profile);
  }

  private static buildContent<K extends LetterKind>(kind: K, params: LetterParamsFor<K>): Content {
    switch (kind) {
      case 'widerspruch':
        return LetterDraftingService.widerspruch(params as WiderspruchParams);
      case 'akteneinsicht':
        return LetterDraftingService.akteneinsicht(params as AkteneinsichtParams);
      case 'ueberpruefungsantrag':
        return LetterDraftingService.ueberpruefungsantrag(params as UeberpruefungsantragParams);
      case 'veraenderungsmitteilung':
        return LetterDraftingService.veraenderungsmitteilung(
          params as VeraenderungsmitteilungParams,
        );
      case 'terminabsage':
        return LetterDraftingService.terminabsage(params as TerminabsageParams);
      case 'arbeitsunfaehigkeit':
        return LetterDraftingService.arbeitsunfaehigkeit(params as ArbeitsunfaehigkeitParams);
      case 'rueckmeldung_vermittlungsvorschlag':
        return LetterDraftingService.rueckmeldungVermittlungsvorschlag(
          params as RueckmeldungVermittlungsvorschlagParams,
        );
      case 'bildungsgutschein':
        return LetterDraftingService.bildungsgutschein(params as BildungsgutscheinParams);
      case 'ortsabwesenheit':
        return LetterDraftingService.ortsabwesenheit(params as OrtsabwesenheitParams);
      case 'freitext':
        return LetterDraftingService.freitext(params as FreitextParams);
    }
  }

  private static widerspruch(params: WiderspruchParams): Content {
    const body = [
      `hiermit lege ich gegen den Bescheid vom ${params.decisionDate} (${params.decisionSubject}) fristgerecht Widerspruch ein.`,
    ];

    if (params.reasons !== undefined) {
      body.push(`Begründung: ${params.reasons}`);
    } else {
      body.push(
        'Eine ausführliche Begründung reiche ich nach, sobald mir vollständige Akteneinsicht gewährt wurde. Ich bitte daher zugleich um Akteneinsicht gemäß § 25 SGB X.',
      );
    }

    if (params.request !== undefined) {
      body.push(`Ich beantrage: ${params.request}`);
    }

    body.push('Um Bestätigung des Eingangs dieses Widerspruchs wird gebeten.');

    return { subject: `Widerspruch gegen Bescheid vom ${params.decisionDate}`, body };
  }

  private static akteneinsicht(params: AkteneinsichtParams): Content {
    const topicSuffix = params.topic === undefined ? '' : ` zum Vorgang ${params.topic}`;
    return {
      subject:
        params.topic === undefined
          ? 'Antrag auf Akteneinsicht'
          : `Antrag auf Akteneinsicht – ${params.topic}`,
      body: [
        `hiermit beantrage ich gemäß § 25 SGB X Einsicht in die mich betreffenden Verfahrensakten${topicSuffix}.`,
        'Ergänzend beantrage ich Auskunft über die zu meiner Person gespeicherten Daten gemäß Art. 15 DSGVO.',
        'Ich bitte um Übersendung von Kopien bzw. um einen Termin zur Akteneinsicht.',
      ],
    };
  }

  private static ueberpruefungsantrag(params: UeberpruefungsantragParams): Content {
    const body = [
      `hiermit beantrage ich gemäß § 44 SGB X die Überprüfung des Bescheids vom ${params.decisionDate} (${params.decisionSubject}), da ich diesen für rechtswidrig halte.`,
    ];

    if (params.reasons !== undefined) {
      body.push(`Begründung: ${params.reasons}`);
    }

    body.push(
      'Ich bitte um erneute Prüfung des Sachverhalts und gegebenenfalls Korrektur des Bescheids, auch mit Wirkung für die Vergangenheit.',
    );

    return { subject: `Überprüfungsantrag zum Bescheid vom ${params.decisionDate}`, body };
  }

  private static veraenderungsmitteilung(params: VeraenderungsmitteilungParams): Content {
    return {
      subject: 'Mitteilung einer Änderung meiner persönlichen Verhältnisse',
      body: [
        `hiermit teile ich Ihnen gemäß meiner Mitwirkungspflicht (§ 60 SGB I) folgende Änderung mit: ${params.change}.`,
        `Die Änderung ist am ${params.effectiveDate} eingetreten bzw. tritt an diesem Tag ein.`,
      ],
    };
  }

  private static terminabsage(params: TerminabsageParams): Content {
    const body = [
      `leider kann ich den Termin am ${params.appointment} aus folgendem Grund nicht wahrnehmen: ${params.reason}.`,
    ];

    body.push(
      params.alternatives === undefined
        ? 'Ich bitte um einen neuen Termin.'
        : `Als Alternative schlage ich vor: ${params.alternatives}.`,
    );

    return { subject: `Absage des Termins am ${params.appointment}`, body };
  }

  private static arbeitsunfaehigkeit(params: ArbeitsunfaehigkeitParams): Content {
    const untilSuffix = params.until === undefined ? '' : `, voraussichtlich bis ${params.until}`;
    const body = [
      `hiermit teile ich mit, dass ich seit dem ${params.since} arbeitsunfähig erkrankt bin${untilSuffix}.`,
    ];

    if (params.appointment !== undefined) {
      body.push(`Den Termin am ${params.appointment} kann ich daher nicht wahrnehmen.`);
    }

    body.push('Eine ärztliche Bescheinigung reiche ich nach bzw. liegt diesem Schreiben bei.');

    return { subject: 'Mitteilung einer Arbeitsunfähigkeit', body };
  }

  private static rueckmeldungVermittlungsvorschlag(
    params: RueckmeldungVermittlungsvorschlagParams,
  ): Content {
    const body: string[] = [];

    if (params.proposalDate !== undefined) {
      body.push(`Bezugnehmend auf Ihren Vermittlungsvorschlag vom ${params.proposalDate}.`);
    }

    body.push(
      `hiermit melde ich mich zu Ihrem Vermittlungsvorschlag für die Stelle ${params.position} bei ${params.employer} zurück.`,
    );

    if (params.appliedOn !== undefined) {
      const channelSuffix = params.channel === undefined ? '' : ` per ${params.channel}`;
      body.push(`Ich habe mich am ${params.appliedOn}${channelSuffix} beworben.`);
    }

    body.push(`Ergebnis: ${params.result}.`);

    return {
      subject:
        params.jobReference === undefined
          ? 'Rückmeldung zum Vermittlungsvorschlag'
          : `Rückmeldung zum Vermittlungsvorschlag ${params.jobReference}`,
      body,
    };
  }

  private static bildungsgutschein(params: BildungsgutscheinParams): Content {
    const body = [
      `hiermit beantrage ich einen Bildungsgutschein für die Maßnahme ${params.course} bei ${params.provider}.`,
      `Begründung: ${params.justification}.`,
    ];

    if (params.period !== undefined) {
      body.push(`Geplanter Zeitraum: ${params.period}.`);
    }

    if (params.certification !== undefined) {
      body.push(`Angestrebter Abschluss/Zertifikat: ${params.certification}.`);
    }

    return { subject: `Antrag auf einen Bildungsgutschein für ${params.course}`, body };
  }

  private static ortsabwesenheit(params: OrtsabwesenheitParams): Content {
    const destinationSuffix = params.destination === undefined ? '' : ` in ${params.destination}`;
    const body = [
      `hiermit beantrage ich Ihre Zustimmung zur Ortsabwesenheit vom ${params.fromDate} bis ${params.toDate}${destinationSuffix}.`,
    ];

    if (params.reason !== undefined) {
      body.push(`Grund: ${params.reason}.`);
    }

    body.push(
      `Erreichbarkeit: ${params.reachable ?? 'Ich bin während dieser Zeit telefonisch bzw. per E-Mail erreichbar.'}`,
    );

    return {
      subject: `Antrag auf Zustimmung zur Ortsabwesenheit vom ${params.fromDate} bis ${params.toDate}`,
      body,
    };
  }

  private static freitext(params: FreitextParams): Content {
    return { subject: params.subject, body: [params.body] };
  }

  private static assemble(content: Content, params: LetterCommonParams, profile?: Profile): string {
    const today = new Date().toISOString().slice(0, 10);
    const lines: string[] = [];

    if (profile?.name !== undefined) {
      lines.push(profile.name);
    }
    if (profile?.address !== undefined) {
      lines.push(profile.address);
    }
    lines.push('');
    lines.push(`${params.place ?? ''}, ${params.date ?? today}`.trim());
    lines.push('');
    lines.push(params.recipient ?? 'Agentur für Arbeit');
    lines.push('');
    lines.push(`Betreff: ${content.subject}`);

    if (params.reference !== undefined) {
      lines.push(`Ihr Zeichen: ${params.reference}`);
    } else if (profile?.kundennummer !== undefined) {
      lines.push(`Kundennummer: ${profile.kundennummer}`);
    }

    lines.push('');
    lines.push('Sehr geehrte Damen und Herren,');
    lines.push('');
    lines.push(...content.body);
    lines.push('');
    lines.push('Mit freundlichen Grüßen');
    lines.push(profile?.name ?? '');

    if (params.attachments !== undefined && params.attachments.length > 0) {
      lines.push('');
      lines.push('Anlagen:');
      lines.push(...params.attachments.map((attachment) => `- ${attachment}`));
    }

    return lines.join('\n');
  }
}

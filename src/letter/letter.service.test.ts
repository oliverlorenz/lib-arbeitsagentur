import { describe, expect, test } from 'vitest';
import { LetterDraftingService } from './letter.service.js';
import { mockProfile, mockWiderspruchParams } from './letter.mocks.js';

describe('LetterDraftingService', () => {
  describe('widerspruch', () => {
    test('requests Akteneinsicht when no reasons are given', () => {
      const letter = LetterDraftingService.draft('widerspruch', mockWiderspruchParams);

      expect(letter).toContain('Widerspruch gegen Bescheid vom 2026-04-01');
      expect(letter).toContain('§ 25 SGB X');
      expect(letter).not.toContain('Begründung:');
    });

    test('includes reasons and an explicit request when given', () => {
      const letter = LetterDraftingService.draft('widerspruch', {
        ...mockWiderspruchParams,
        reasons: 'Die Anrechnung des Nebeneinkommens ist fehlerhaft.',
        request: 'Neuberechnung der Leistungshöhe.',
      });

      expect(letter).toContain('Begründung: Die Anrechnung des Nebeneinkommens ist fehlerhaft.');
      expect(letter).toContain('Ich beantrage: Neuberechnung der Leistungshöhe.');
      expect(letter).not.toContain('§ 25 SGB X');
    });
  });

  describe('akteneinsicht', () => {
    test('without a topic', () => {
      const letter = LetterDraftingService.draft('akteneinsicht', {});

      expect(letter).toContain('Betreff: Antrag auf Akteneinsicht');
      expect(letter).toContain('§ 25 SGB X');
      expect(letter).toContain('Art. 15 DSGVO');
    });

    test('with a topic', () => {
      const letter = LetterDraftingService.draft('akteneinsicht', { topic: 'ALG I Bewilligung' });

      expect(letter).toContain('Betreff: Antrag auf Akteneinsicht – ALG I Bewilligung');
      expect(letter).toContain('zum Vorgang ALG I Bewilligung');
    });
  });

  describe('ueberpruefungsantrag', () => {
    test('without reasons', () => {
      const letter = LetterDraftingService.draft('ueberpruefungsantrag', {
        decisionDate: '2026-01-10',
        decisionSubject: 'Sanktionsbescheid',
      });

      expect(letter).toContain('§ 44 SGB X');
      expect(letter).not.toContain('Begründung:');
    });

    test('with reasons', () => {
      const letter = LetterDraftingService.draft('ueberpruefungsantrag', {
        decisionDate: '2026-01-10',
        decisionSubject: 'Sanktionsbescheid',
        reasons: 'Der Sachverhalt wurde falsch gewürdigt.',
      });

      expect(letter).toContain('Begründung: Der Sachverhalt wurde falsch gewürdigt.');
    });
  });

  test('veraenderungsmitteilung', () => {
    const letter = LetterDraftingService.draft('veraenderungsmitteilung', {
      change: 'Umzug nach Berlin',
      effectiveDate: '2026-05-01',
    });

    expect(letter).toContain('§ 60 SGB I');
    expect(letter).toContain('Umzug nach Berlin');
    expect(letter).toContain('2026-05-01');
  });

  describe('terminabsage', () => {
    test('without alternatives', () => {
      const letter = LetterDraftingService.draft('terminabsage', {
        appointment: '20.10.2026, 9:30 Uhr',
        reason: 'Kurzfristige Erkrankung',
      });

      expect(letter).toContain('Ich bitte um einen neuen Termin.');
    });

    test('with alternatives', () => {
      const letter = LetterDraftingService.draft('terminabsage', {
        appointment: '20.10.2026, 9:30 Uhr',
        reason: 'Kurzfristige Erkrankung',
        alternatives: '21.10.2026 oder 22.10.2026',
      });

      expect(letter).toContain('Als Alternative schlage ich vor: 21.10.2026 oder 22.10.2026.');
    });
  });

  describe('arbeitsunfaehigkeit', () => {
    test('minimal (only since)', () => {
      const letter = LetterDraftingService.draft('arbeitsunfaehigkeit', { since: '2026-04-01' });

      expect(letter).toContain('seit dem 2026-04-01 arbeitsunfähig');
      expect(letter).not.toContain('voraussichtlich bis');
      expect(letter).not.toContain('kann ich daher nicht wahrnehmen');
    });

    test('with until and appointment', () => {
      const letter = LetterDraftingService.draft('arbeitsunfaehigkeit', {
        since: '2026-04-01',
        until: '2026-04-10',
        appointment: '05.04.2026, 10:00 Uhr',
      });

      expect(letter).toContain('voraussichtlich bis 2026-04-10');
      expect(letter).toContain(
        'Den Termin am 05.04.2026, 10:00 Uhr kann ich daher nicht wahrnehmen.',
      );
    });
  });

  describe('rueckmeldung_vermittlungsvorschlag', () => {
    test('minimal', () => {
      const letter = LetterDraftingService.draft('rueckmeldung_vermittlungsvorschlag', {
        position: 'Lagerist',
        employer: 'Beispiel GmbH',
        result: 'Absage erhalten',
      });

      expect(letter).toContain('Betreff: Rückmeldung zum Vermittlungsvorschlag');
      expect(letter).not.toContain('Bezugnehmend auf');
      expect(letter).not.toContain('Ich habe mich am');
    });

    test('full', () => {
      const letter = LetterDraftingService.draft('rueckmeldung_vermittlungsvorschlag', {
        position: 'Lagerist',
        employer: 'Beispiel GmbH',
        result: 'Absage erhalten',
        proposalDate: '2026-03-01',
        jobReference: 'REF-123',
        appliedOn: '2026-03-05',
        channel: 'E-Mail',
      });

      expect(letter).toContain('Betreff: Rückmeldung zum Vermittlungsvorschlag REF-123');
      expect(letter).toContain('Bezugnehmend auf Ihren Vermittlungsvorschlag vom 2026-03-01.');
      expect(letter).toContain('Ich habe mich am 2026-03-05 per E-Mail beworben.');
    });

    test('appliedOn without a channel', () => {
      const letter = LetterDraftingService.draft('rueckmeldung_vermittlungsvorschlag', {
        position: 'Lagerist',
        employer: 'Beispiel GmbH',
        result: 'Absage erhalten',
        appliedOn: '2026-03-05',
      });

      expect(letter).toContain('Ich habe mich am 2026-03-05 beworben.');
    });
  });

  describe('bildungsgutschein', () => {
    test('minimal', () => {
      const letter = LetterDraftingService.draft('bildungsgutschein', {
        course: 'SAP-Weiterbildung',
        provider: 'Bildungswerk XY',
        justification: 'Fachkräftemangel im Zielberuf',
      });

      expect(letter).not.toContain('Geplanter Zeitraum');
      expect(letter).not.toContain('Angestrebter Abschluss');
    });

    test('full', () => {
      const letter = LetterDraftingService.draft('bildungsgutschein', {
        course: 'SAP-Weiterbildung',
        provider: 'Bildungswerk XY',
        justification: 'Fachkräftemangel im Zielberuf',
        period: '01.09.2026 - 31.03.2027',
        certification: 'SAP-Zertifikat',
      });

      expect(letter).toContain('Geplanter Zeitraum: 01.09.2026 - 31.03.2027.');
      expect(letter).toContain('Angestrebter Abschluss/Zertifikat: SAP-Zertifikat.');
    });
  });

  describe('ortsabwesenheit', () => {
    test('minimal uses the default reachability note', () => {
      const letter = LetterDraftingService.draft('ortsabwesenheit', {
        fromDate: '2026-07-01',
        toDate: '2026-07-14',
      });

      expect(letter).toContain('telefonisch bzw. per E-Mail erreichbar');
      expect(letter).not.toContain('Grund:');
    });

    test('full', () => {
      const letter = LetterDraftingService.draft('ortsabwesenheit', {
        fromDate: '2026-07-01',
        toDate: '2026-07-14',
        destination: 'Italien',
        reason: 'Familienurlaub',
        reachable: 'Nur per E-Mail erreichbar.',
      });

      expect(letter).toContain('in Italien');
      expect(letter).toContain('Grund: Familienurlaub.');
      expect(letter).toContain('Erreichbarkeit: Nur per E-Mail erreichbar.');
    });
  });

  test('freitext passes subject and body through verbatim', () => {
    const letter = LetterDraftingService.draft('freitext', {
      subject: 'Rückfrage zu meinem Leistungsbezug',
      body: 'Ich habe eine Rückfrage zu meiner letzten Zahlung.',
    });

    expect(letter).toContain('Betreff: Rückfrage zu meinem Leistungsbezug');
    expect(letter).toContain('Ich habe eine Rückfrage zu meiner letzten Zahlung.');
  });

  describe('letter assembly (profile, recipient, reference, attachments)', () => {
    test('uses a profile for sender name, address and Kundennummer as reference fallback', () => {
      const letter = LetterDraftingService.draft(
        'freitext',
        { subject: 'Test', body: 'Testinhalt' },
        mockProfile,
      );

      expect(letter).toContain('Max Mustermann');
      expect(letter).toContain('Musterstraße 1, 12345 Musterstadt');
      expect(letter).toContain('Kundennummer: 123A456789');
    });

    test('prefers an explicit reference over the profile Kundennummer', () => {
      const letter = LetterDraftingService.draft(
        'freitext',
        { subject: 'Test', body: 'Testinhalt', reference: 'ZEICHEN-1' },
        mockProfile,
      );

      expect(letter).toContain('Ihr Zeichen: ZEICHEN-1');
      expect(letter).not.toContain('Kundennummer:');
    });

    test('omits sender lines and reference when nothing is given', () => {
      const letter = LetterDraftingService.draft('freitext', {
        subject: 'Test',
        body: 'Testinhalt',
      });

      expect(letter).not.toContain('Ihr Zeichen:');
      expect(letter).not.toContain('Kundennummer:');
    });

    test('uses a custom recipient, place and date when given', () => {
      const letter = LetterDraftingService.draft('freitext', {
        subject: 'Test',
        body: 'Testinhalt',
        recipient: 'Jobcenter Beispielstadt',
        place: 'Beispielstadt',
        date: '2026-06-01',
      });

      expect(letter).toContain('Jobcenter Beispielstadt');
      expect(letter).toContain('Beispielstadt, 2026-06-01');
    });

    test('defaults the recipient to Agentur für Arbeit and the date to today', () => {
      const letter = LetterDraftingService.draft('freitext', {
        subject: 'Test',
        body: 'Testinhalt',
      });
      const today = new Date().toISOString().slice(0, 10);

      expect(letter).toContain('Agentur für Arbeit');
      expect(letter).toContain(`, ${today}`);
    });

    test('lists attachments when given, and omits the section otherwise', () => {
      const withAttachments = LetterDraftingService.draft('freitext', {
        subject: 'Test',
        body: 'Testinhalt',
        attachments: ['Ärztliches Attest', 'Nachweis Bewerbung'],
      });
      const without = LetterDraftingService.draft('freitext', {
        subject: 'Test',
        body: 'Testinhalt',
      });

      expect(withAttachments).toContain('Anlagen:');
      expect(withAttachments).toContain('- Ärztliches Attest');
      expect(withAttachments).toContain('- Nachweis Bewerbung');
      expect(without).not.toContain('Anlagen:');
    });
  });
});

export type LetterKind =
  | 'widerspruch'
  | 'akteneinsicht'
  | 'ueberpruefungsantrag'
  | 'veraenderungsmitteilung'
  | 'terminabsage'
  | 'arbeitsunfaehigkeit'
  | 'rueckmeldung_vermittlungsvorschlag'
  | 'bildungsgutschein'
  | 'ortsabwesenheit'
  | 'freitext';

export type LetterCommonParams = {
  recipient?: string;
  reference?: string;
  date?: string;
  place?: string;
  attachments?: string[];
};

export type WiderspruchParams = LetterCommonParams & {
  decisionDate: string;
  decisionSubject: string;
  reasons?: string;
  request?: string;
};

export type AkteneinsichtParams = LetterCommonParams & {
  topic?: string;
};

export type UeberpruefungsantragParams = LetterCommonParams & {
  decisionDate: string;
  decisionSubject: string;
  reasons?: string;
};

export type VeraenderungsmitteilungParams = LetterCommonParams & {
  change: string;
  effectiveDate: string;
};

export type TerminabsageParams = LetterCommonParams & {
  appointment: string;
  reason: string;
  alternatives?: string;
};

export type ArbeitsunfaehigkeitParams = LetterCommonParams & {
  since: string;
  until?: string;
  appointment?: string;
};

export type RueckmeldungVermittlungsvorschlagParams = LetterCommonParams & {
  position: string;
  employer: string;
  result: string;
  proposalDate?: string;
  jobReference?: string;
  appliedOn?: string;
  channel?: string;
};

export type BildungsgutscheinParams = LetterCommonParams & {
  course: string;
  provider: string;
  justification: string;
  period?: string;
  certification?: string;
};

export type OrtsabwesenheitParams = LetterCommonParams & {
  fromDate: string;
  toDate: string;
  destination?: string;
  reason?: string;
  reachable?: string;
};

export type FreitextParams = LetterCommonParams & {
  subject: string;
  body: string;
};

export type LetterParamsFor<K extends LetterKind> = K extends 'widerspruch'
  ? WiderspruchParams
  : K extends 'akteneinsicht'
    ? AkteneinsichtParams
    : K extends 'ueberpruefungsantrag'
      ? UeberpruefungsantragParams
      : K extends 'veraenderungsmitteilung'
        ? VeraenderungsmitteilungParams
        : K extends 'terminabsage'
          ? TerminabsageParams
          : K extends 'arbeitsunfaehigkeit'
            ? ArbeitsunfaehigkeitParams
            : K extends 'rueckmeldung_vermittlungsvorschlag'
              ? RueckmeldungVermittlungsvorschlagParams
              : K extends 'bildungsgutschein'
                ? BildungsgutscheinParams
                : K extends 'ortsabwesenheit'
                  ? OrtsabwesenheitParams
                  : K extends 'freitext'
                    ? FreitextParams
                    : never;

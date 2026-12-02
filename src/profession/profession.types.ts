export type ProfessionSummary = {
  id: number;
  title: string;
};

export type ProfessionReference = {
  id: number;
  title: string;
};

export type ProfessionSection = {
  id: string;
  heading: string;
  contentHtml: string;
};

export type ProfessionProfile = {
  id: number;
  code: string;
  kldbCode: string;
  title: string;
  taskFields: ProfessionReference[];
  adjustmentTrainings: ProfessionReference[];
  promotionTrainings: ProfessionReference[];
  sections: ProfessionSection[];
};

type RawBerufReference = {
  id: number;
  kurzBezeichnungNeutral: string;
};

type RawInfoFeld = {
  id: string;
  ueberschrift: string;
  content: string;
};

export type RawBerufSearchItem = {
  id: number;
  kurzBezeichnungNeutral: string;
};

export type RawBerufSearchResponse = {
  _embedded?: {
    berufSucheList: RawBerufSearchItem[];
  };
};

export type RawBerufDetail = {
  id: number;
  codenr: string;
  kldb2010: string;
  bezeichnungNeutral: string;
  taetigkeitsfelder: RawBerufReference[];
  anpassungsweiterbildungen: RawBerufReference[];
  aufstiegsweiterbildungen: RawBerufReference[];
  infofelder: RawInfoFeld[];
};

export type ProfessionSearchQueryParams = {
  suchwoerter: string;
  size?: number;
};

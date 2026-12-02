import type {
  ProfessionProfile,
  ProfessionReference,
  ProfessionSearchQueryParams,
  ProfessionSection,
  ProfessionSummary,
  RawBerufDetail,
  RawBerufSearchItem,
  RawBerufSearchResponse,
} from './profession.types.js';

export class ProfessionMapper {
  public static toSearchQueryParams(query: string, size?: number): ProfessionSearchQueryParams {
    return {
      suchwoerter: query,
      size,
    };
  }

  public static fromApiSearchResponse(raw: RawBerufSearchResponse): ProfessionSummary[] {
    return (raw._embedded?.berufSucheList ?? []).map((item) =>
      ProfessionMapper.fromApiSearchItem(item),
    );
  }

  public static fromApiSearchItem(raw: RawBerufSearchItem): ProfessionSummary {
    return {
      id: raw.id,
      title: raw.kurzBezeichnungNeutral,
    };
  }

  public static fromApiDetail(raw: RawBerufDetail, sections?: string[]): ProfessionProfile {
    const allSections = raw.infofelder.map((section) => ProfessionMapper.fromApiSection(section));
    return {
      id: raw.id,
      code: raw.codenr,
      kldbCode: raw.kldb2010,
      title: raw.bezeichnungNeutral,
      taskFields: raw.taetigkeitsfelder.map((reference) =>
        ProfessionMapper.fromApiReference(reference),
      ),
      adjustmentTrainings: raw.anpassungsweiterbildungen.map((reference) =>
        ProfessionMapper.fromApiReference(reference),
      ),
      promotionTrainings: raw.aufstiegsweiterbildungen.map((reference) =>
        ProfessionMapper.fromApiReference(reference),
      ),
      sections:
        sections === undefined
          ? allSections
          : allSections.filter((section) => sections.includes(section.id)),
    };
  }

  public static fromApiReference(raw: {
    id: number;
    kurzBezeichnungNeutral: string;
  }): ProfessionReference {
    return {
      id: raw.id,
      title: raw.kurzBezeichnungNeutral,
    };
  }

  public static fromApiSection(raw: {
    id: string;
    ueberschrift: string;
    content: string;
  }): ProfessionSection {
    return {
      id: raw.id,
      heading: raw.ueberschrift,
      contentHtml: raw.content,
    };
  }
}

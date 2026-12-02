import type {
  JobContractDuration,
  JobDetails,
  JobListing,
  JobOfferType,
  JobSearchParams,
  JobSearchResponse,
  JobSearchResult,
  JobWorkingTime,
  RawJobDetails,
  RawJobListing,
  RawJobSearchQueryParams,
  RawJobSearchResponse,
  RawJobSearchResultItem,
  RawWorkplace,
  Workplace,
} from './job-search.types.js';

const OFFER_TYPE_CODES: Record<JobOfferType, number> = {
  arbeit: 1,
  selbststaendigkeit: 2,
  ausbildung: 4,
  praktikum: 34,
};

const CONTRACT_DURATION_CODES: Record<JobContractDuration, number> = {
  befristet: 1,
  unbefristet: 2,
  'keine-angabe': 3,
};

const WORKING_TIME_CODES: Record<JobWorkingTime, string> = {
  vollzeit: 'vz',
  teilzeit: 'tz',
  'schicht-nacht-wochenende': 'snw',
  minijob: 'mj',
};

export class JobSearchMapper {
  public static toQueryParams(params: JobSearchParams): RawJobSearchQueryParams {
    return {
      was: params.what,
      wo: params.where,
      berufsfeld: params.occupationalField,
      arbeitgeber: params.employer,
      umkreis: params.radiusKm,
      veroeffentlichtseit: params.publishedSinceDays,
      zeitarbeit: params.includeTempAgencies,
      pav: params.includePrivateAgencies,
      angebotsart: params.offerTypes?.map((type) => OFFER_TYPE_CODES[type]).join(';'),
      befristung: params.contractDuration
        ?.map((duration) => CONTRACT_DURATION_CODES[duration])
        .join(';'),
      arbeitszeit: params.workingTime?.map((time) => WORKING_TIME_CODES[time]).join(';'),
      behinderung: params.disabilitySuitable,
      page: params.page,
      size: params.size,
    };
  }

  public static fromApiSearchResponse(raw: RawJobSearchResponse): JobSearchResponse {
    return {
      results: raw.ergebnisliste.map((item) => JobSearchMapper.fromApiSearchResultItem(item)),
      maxResults: raw.maxErgebnisse,
      page: raw.page,
      size: raw.size,
    };
  }

  public static fromApiSearchResultItem(raw: RawJobSearchResultItem): JobSearchResult {
    return {
      ...JobSearchMapper.fromApiListing(raw),
      distanceKm: raw.entfernung,
    };
  }

  public static fromApiJobDetails(raw: RawJobDetails): JobDetails {
    return {
      ...JobSearchMapper.fromApiListing(raw),
      description: raw.stellenangebotsBeschreibung,
      supervised: raw.istBetreut,
      partnerName: raw.allianzpartnerName,
      partnerUrl: raw.allianzpartnerUrl,
    };
  }

  public static fromApiWorkplace(raw: RawWorkplace): Workplace {
    return {
      street: raw.adresse?.strasse,
      houseNumber: raw.adresse?.hausnummer,
      postcode: raw.adresse?.plz,
      city: raw.adresse?.ort,
      region: raw.adresse?.region,
      country: raw.adresse?.land,
      latitude: raw.breite,
      longitude: raw.laenge,
    };
  }

  private static fromApiListing(raw: RawJobListing): JobListing {
    return {
      referenceNumber: raw.referenznummer,
      title: raw.stellenangebotsTitel,
      profession: raw.hauptberuf,
      allProfessions: raw.alleBerufe,
      employer: raw.firma,
      employerLogoHash: raw.arbeitgeberKundennummerHash,
      offerType: raw.stellenangebotsart,
      fullTime: raw.arbeitszeitVollzeit,
      homeOfficePossible: raw.homeofficemoeglich,
      homeOfficeType: raw.homeofficetyp,
      contractDuration: raw.vertragsdauer,
      compensationInfo: raw.verguetungsangabe,
      startDate: raw.eintrittszeitraum?.von,
      publishedSince: raw.veroeffentlichungszeitraum?.von,
      firstPublishedAt: raw.datumErsteVeroeffentlichung,
      modifiedAt: raw.aenderungsdatum,
      workplaces: raw.stellenlokationen?.map((workplace) =>
        JobSearchMapper.fromApiWorkplace(workplace),
      ),
    };
  }
}

export type JobOfferType = 'arbeit' | 'selbststaendigkeit' | 'ausbildung' | 'praktikum';
export type JobContractDuration = 'befristet' | 'unbefristet' | 'keine-angabe';
export type JobWorkingTime = 'vollzeit' | 'teilzeit' | 'schicht-nacht-wochenende' | 'minijob';

export type JobSearchParams = {
  what?: string;
  where?: string;
  occupationalField?: string;
  employer?: string;
  radiusKm?: number;
  publishedSinceDays?: number;
  includeTempAgencies?: boolean;
  includePrivateAgencies?: boolean;
  offerTypes?: JobOfferType[];
  contractDuration?: JobContractDuration[];
  workingTime?: JobWorkingTime[];
  disabilitySuitable?: boolean;
  page?: number;
  size?: number;
};

export type RawJobSearchQueryParams = {
  was?: string;
  wo?: string;
  berufsfeld?: string;
  arbeitgeber?: string;
  umkreis?: number;
  veroeffentlichtseit?: number;
  zeitarbeit?: boolean;
  pav?: boolean;
  angebotsart?: string;
  befristung?: string;
  arbeitszeit?: string;
  behinderung?: boolean;
  page?: number;
  size?: number;
};

type RawDateRange = {
  von?: string;
  bis?: string;
};

type RawAddress = {
  strasse?: string;
  hausnummer?: string;
  plz?: string;
  ort?: string;
  region?: string;
  land?: string;
};

export type RawWorkplace = {
  adresse?: RawAddress;
  breite?: number;
  laenge?: number;
};

export type RawJobListing = {
  referenznummer: string;
  stellenangebotsTitel: string;
  hauptberuf?: string;
  alleBerufe?: string[];
  firma?: string;
  arbeitgeberKundennummerHash?: string;
  stellenangebotsart?: string;
  arbeitszeitVollzeit?: boolean;
  homeofficemoeglich?: boolean;
  homeofficetyp?: string;
  vertragsdauer?: string;
  verguetungsangabe?: string;
  eintrittszeitraum?: RawDateRange;
  veroeffentlichungszeitraum?: RawDateRange;
  datumErsteVeroeffentlichung?: string;
  aenderungsdatum?: string;
  stellenlokationen?: RawWorkplace[];
};

export type RawJobSearchResultItem = RawJobListing & {
  entfernung?: number;
};

export type RawJobDetails = RawJobListing & {
  stellenangebotsBeschreibung?: string;
  istBetreut?: boolean;
  allianzpartnerName?: string;
  allianzpartnerUrl?: string;
};

export type RawJobSearchResponse = {
  ergebnisliste: RawJobSearchResultItem[];
  maxErgebnisse: number;
  page: number;
  size: number;
};

export type Workplace = {
  street?: string;
  houseNumber?: string;
  postcode?: string;
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
};

export type JobListing = {
  referenceNumber: string;
  title: string;
  profession?: string;
  allProfessions?: string[];
  employer?: string;
  employerLogoHash?: string;
  offerType?: string;
  fullTime?: boolean;
  homeOfficePossible?: boolean;
  homeOfficeType?: string;
  contractDuration?: string;
  compensationInfo?: string;
  startDate?: string;
  publishedSince?: string;
  firstPublishedAt?: string;
  modifiedAt?: string;
  workplaces?: Workplace[];
};

export type JobSearchResult = JobListing & {
  distanceKm?: number;
};

export type JobDetails = JobListing & {
  description?: string;
  supervised?: boolean;
  partnerName?: string;
  partnerUrl?: string;
};

export type JobSearchResponse = {
  results: JobSearchResult[];
  maxResults: number;
  page: number;
  size: number;
};

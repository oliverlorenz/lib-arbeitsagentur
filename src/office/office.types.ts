export type OfficeAddress = {
  street?: string;
  postcode?: string;
  city?: string;
};

export type Office = {
  id: string;
  kind: string;
  locationType: string;
  title: string;
  url: string;
  address: OfficeAddress;
};

export type RawOfficeAddress = {
  street?: string;
  zipCode?: string;
  city?: string;
};

export type RawOffice = {
  identifier: string;
  dienststellenType: string;
  type: string;
  title: string;
  url: string;
  visitingAddress: RawOfficeAddress;
};

export type RawOfficeSearchResponse = {
  ergebnisse: RawOffice[];
  gesamttreffer: number;
};

export type RawOfficeSearchQueryParams = {
  plz?: string;
  ort?: string;
  maxErgebnisse?: number;
};

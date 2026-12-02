import type {
  Office,
  OfficeAddress,
  RawOffice,
  RawOfficeAddress,
  RawOfficeSearchQueryParams,
  RawOfficeSearchResponse,
} from './office.types.js';

const POSTCODE_PATTERN = /^\d+$/;

export class OfficeMapper {
  public static toQueryParams(query: string, maxResults?: number): RawOfficeSearchQueryParams {
    const trimmed = query.trim();
    return {
      ...(POSTCODE_PATTERN.test(trimmed) ? { plz: trimmed } : { ort: trimmed }),
      maxErgebnisse: maxResults,
    };
  }

  public static fromApiSearchResponse(raw: RawOfficeSearchResponse, kinds?: string[]): Office[] {
    const offices = raw.ergebnisse.map((office) => OfficeMapper.fromApiOffice(office));
    return kinds === undefined ? offices : offices.filter((office) => kinds.includes(office.kind));
  }

  public static fromApiOffice(raw: RawOffice): Office {
    return {
      id: raw.identifier,
      kind: raw.dienststellenType,
      locationType: raw.type,
      title: raw.title,
      url: raw.url,
      address: OfficeMapper.fromApiAddress(raw.visitingAddress),
    };
  }

  public static fromApiAddress(raw: RawOfficeAddress): OfficeAddress {
    return {
      street: raw.street,
      postcode: raw.zipCode,
      city: raw.city,
    };
  }
}

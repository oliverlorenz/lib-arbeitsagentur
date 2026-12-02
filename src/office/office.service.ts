import type { AxiosInstance } from 'axios';
import { OfficeMapper } from './office.mapper.js';
import type { Office, RawOfficeSearchResponse } from './office.types.js';

const BASE_URL = 'https://rest.arbeitsagentur.de/portal/dvosuche/pc/v1/portalsearch';
const API_KEY = 'portal_portalsuche';

export class OfficeFinderService {
  public static createInstance(axios: AxiosInstance): OfficeFinderService {
    return new OfficeFinderService(axios);
  }

  constructor(private readonly axios: AxiosInstance) {}

  public async findOffices(
    query: string,
    kinds?: string[],
    maxResults?: number,
  ): Promise<Office[] | undefined> {
    const response = await this.axios.get<RawOfficeSearchResponse>(BASE_URL, {
      headers: { 'X-API-Key': API_KEY },
      params: OfficeMapper.toQueryParams(query, maxResults),
    });
    return OfficeMapper.fromApiSearchResponse(response.data, kinds);
  }

  public async findOfficesOrFail(
    query: string,
    kinds?: string[],
    maxResults?: number,
  ): Promise<Office[]> {
    const result = await this.findOffices(query, kinds, maxResults);
    if (!result) throw new Error(`Failed to find offices for "${query}": No response`);
    return result;
  }
}

import type { AxiosInstance } from 'axios';
import { ProfessionMapper } from './profession.mapper.js';
import type {
  ProfessionProfile,
  ProfessionSummary,
  RawBerufDetail,
  RawBerufSearchResponse,
} from './profession.types.js';

const BASE_URL = 'https://rest.arbeitsagentur.de/infosysbub/bnet/pc/v1';
const API_KEY = 'infosysbub-berufenet';

export class ProfessionService {
  public static createInstance(axios: AxiosInstance): ProfessionService {
    return new ProfessionService(axios);
  }

  constructor(private readonly axios: AxiosInstance) {}

  public async searchProfessions(
    query: string,
    size?: number,
  ): Promise<ProfessionSummary[] | undefined> {
    const response = await this.axios.get<RawBerufSearchResponse>(`${BASE_URL}/berufe`, {
      headers: { 'X-API-KEY': API_KEY },
      params: ProfessionMapper.toSearchQueryParams(query, size),
    });
    return ProfessionMapper.fromApiSearchResponse(response.data);
  }

  public async searchProfessionsOrFail(query: string, size?: number): Promise<ProfessionSummary[]> {
    const result = await this.searchProfessions(query, size);
    if (!result) throw new Error(`Failed to search professions for "${query}": No response`);
    return result;
  }

  public async getProfession(
    professionId: string,
    sections?: string[],
  ): Promise<ProfessionProfile | undefined> {
    const response = await this.axios.get<RawBerufDetail[]>(`${BASE_URL}/berufe/${professionId}`, {
      headers: { 'X-API-KEY': API_KEY },
    });
    if (response.data.length === 0) return undefined;
    return ProfessionMapper.fromApiDetail(response.data[0], sections);
  }

  public async getProfessionOrFail(
    professionId: string,
    sections?: string[],
  ): Promise<ProfessionProfile> {
    const result = await this.getProfession(professionId, sections);
    if (!result) throw new Error(`Failed to get profession ${professionId}: No response`);
    return result;
  }
}

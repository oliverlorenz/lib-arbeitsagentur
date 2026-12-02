import type { AxiosInstance } from 'axios';
import type {
  MeineBaVerlaufConfig,
  VerlaufEntry,
  VerlaufEntryDetail,
  VerlaufFilter,
} from './meineba-verlauf.types.js';

export class MeineBaVerlaufService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaVerlaufConfig,
  ): MeineBaVerlaufService {
    return new MeineBaVerlaufService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaVerlaufConfig,
  ) {}

  public async listVerlauf(filter?: VerlaufFilter): Promise<VerlaufEntry[]> {
    const response = await this.axios.get<VerlaufEntry[]>(this.config.listEndpoint, {
      params: filter,
    });
    return response.data;
  }

  public async getVerlaufEintrag(entryId: string): Promise<VerlaufEntryDetail | undefined> {
    const response = await this.axios.get<VerlaufEntryDetail | null>(
      `${this.config.entryEndpoint}/${entryId}`,
    );
    return response.data ?? undefined;
  }

  public async getVerlaufEintragOrFail(entryId: string): Promise<VerlaufEntryDetail> {
    const result = await this.getVerlaufEintrag(entryId);
    if (!result) throw new Error(`Failed to get Verlauf entry ${entryId}: No response`);
    return result;
  }
}

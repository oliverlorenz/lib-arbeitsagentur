import type { AxiosInstance } from 'axios';
import type {
  AntragDetail,
  AntragSummary,
  MeineBaAntraegeConfig,
} from './meineba-antraege.types.js';

export class MeineBaAntraegeService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaAntraegeConfig,
  ): MeineBaAntraegeService {
    return new MeineBaAntraegeService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaAntraegeConfig,
  ) {}

  public async listAntraege(limit?: number): Promise<AntragSummary[]> {
    const response = await this.axios.get<AntragSummary[]>(this.config.listEndpoint, {
      params: limit === undefined ? undefined : { limit },
    });
    return response.data;
  }

  public async getAntrag(
    aueVersion: string,
    vorgangsId: string,
  ): Promise<AntragDetail | undefined> {
    const response = await this.axios.get<AntragDetail | null>(this.config.detailEndpoint, {
      params: { aueVersion, vorgangsId },
    });
    return response.data ?? undefined;
  }

  public async getAntragOrFail(aueVersion: string, vorgangsId: string): Promise<AntragDetail> {
    const result = await this.getAntrag(aueVersion, vorgangsId);
    if (!result) throw new Error(`Failed to get Antrag ${vorgangsId}: No response`);
    return result;
  }
}

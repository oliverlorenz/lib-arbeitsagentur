import type { AxiosInstance } from 'axios';
import type { MeineBaTermin, MeineBaTermineConfig } from './meineba-termine.types.js';

export class MeineBaTermineService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaTermineConfig,
  ): MeineBaTermineService {
    return new MeineBaTermineService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaTermineConfig,
  ) {}

  public async listTermine(now?: boolean): Promise<MeineBaTermin[]> {
    const response = await this.axios.get<MeineBaTermin[]>(this.config.listEndpoint, {
      params: now === undefined ? undefined : { now },
    });
    return response.data;
  }
}

import type { AxiosInstance } from 'axios';
import type { Leistungen, MeineBaLeistungenConfig } from './meineba-leistungen.types.js';

export class MeineBaLeistungenService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaLeistungenConfig,
  ): MeineBaLeistungenService {
    return new MeineBaLeistungenService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaLeistungenConfig,
  ) {}

  public async getLeistungen(): Promise<Leistungen | undefined> {
    const response = await this.axios.get<Leistungen | null>(this.config.endpoint);
    return response.data ?? undefined;
  }

  public async getLeistungenOrFail(): Promise<Leistungen> {
    const result = await this.getLeistungen();
    if (!result) throw new Error('Failed to get Leistungen: No response');
    return result;
  }
}

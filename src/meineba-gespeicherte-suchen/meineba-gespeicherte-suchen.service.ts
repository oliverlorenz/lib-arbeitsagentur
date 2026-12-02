import type { AxiosInstance } from 'axios';
import type {
  GespeicherteSuche,
  MeineBaGespeicherteSuchenConfig,
} from './meineba-gespeicherte-suchen.types.js';

export class MeineBaGespeicherteSuchenService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaGespeicherteSuchenConfig,
  ): MeineBaGespeicherteSuchenService {
    return new MeineBaGespeicherteSuchenService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaGespeicherteSuchenConfig,
  ) {}

  public async getGespeicherteSuchen(): Promise<GespeicherteSuche[]> {
    const response = await this.axios.get<GespeicherteSuche[]>(this.config.endpoint);
    return response.data;
  }
}

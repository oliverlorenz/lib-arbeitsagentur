import type { AxiosInstance } from 'axios';
import type {
  MeineBaMerklisteConfig,
  MerklisteEntry,
  MerklisteStatus,
} from './meineba-merkliste.types.js';

export class MeineBaMerklisteService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaMerklisteConfig,
  ): MeineBaMerklisteService {
    return new MeineBaMerklisteService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaMerklisteConfig,
  ) {}

  public async getMerkliste(): Promise<MerklisteEntry[]> {
    const response = await this.axios.get<MerklisteEntry[]>(this.config.listEndpoint);
    return response.data;
  }

  public async setMerkliste(
    referenceNumber: string,
    note?: string,
    status?: MerklisteStatus,
  ): Promise<MerklisteEntry> {
    const response = await this.axios.post<MerklisteEntry>(this.config.setEndpoint, {
      referenceNumber,
      note,
      status,
    });
    return response.data;
  }

  public async removeFromMerkliste(referenceNumber: string): Promise<void> {
    await this.axios.delete(`${this.config.removeEndpoint}/${referenceNumber}`);
  }
}

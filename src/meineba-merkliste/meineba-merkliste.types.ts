export type MerklisteStatus = 'BEWORBEN' | 'EINGELADEN' | 'ZUSAGE' | 'ABSAGE';

export type MerklisteEntry = {
  referenceNumber: string;
  note?: string;
  status?: MerklisteStatus;
  addedAt?: string;
};

/**
 * Endpoint paths for one "Meine BA" Merkliste backend. Undocumented API
 * per #26 — this library does not hardcode or guess them; the caller
 * supplies verified values, the same way #20-#25 do.
 */
export type MeineBaMerklisteConfig = {
  listEndpoint: string;
  setEndpoint: string;
  removeEndpoint: string;
};

export type VerlaufEntry = {
  id: string;
  type: string;
  title: string;
  date: string;
  summary?: string;
};

export type VerlaufDocument = {
  id: string;
  fileName: string;
  sizeBytes?: number;
};

export type VerlaufEntryDetail = VerlaufEntry & {
  documents: VerlaufDocument[];
};

export type VerlaufFilter = {
  limit?: number;
  before?: string;
  search?: string;
};

/**
 * Endpoint paths for one "Meine BA" Verlauf backend. Undocumented API per
 * #23 — this library does not hardcode or guess them; the caller supplies
 * verified values, the same way #20-#22 do.
 */
export type MeineBaVerlaufConfig = {
  listEndpoint: string;
  entryEndpoint: string;
};

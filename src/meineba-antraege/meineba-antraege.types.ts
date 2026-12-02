export type AntragSummary = {
  aueVersion: string;
  vorgangsId: string;
  subject?: string;
  status: string;
  actionRequired?: boolean;
  submittedAt?: string;
};

export type AntragDocument = {
  id: string;
  fileName: string;
  sizeBytes?: number;
};

export type AntragDetail = AntragSummary & {
  requiredActions: string[];
  documents: AntragDocument[];
};

/**
 * Endpoint paths for one "Meine BA" Antragsübersicht backend.
 * Undocumented API per #24 — this library does not hardcode or guess
 * them; the caller supplies verified values, the same way #20-#23 do.
 */
export type MeineBaAntraegeConfig = {
  listEndpoint: string;
  detailEndpoint: string;
};

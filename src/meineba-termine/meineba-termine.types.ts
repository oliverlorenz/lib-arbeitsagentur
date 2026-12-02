export type MeineBaTermin = {
  id: string;
  subject: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  office?: string;
  cancellable?: boolean;
};

/**
 * Endpoint path for the "Meine BA" Termine backend. Undocumented API per
 * #22 — this library does not hardcode or guess it; the caller supplies a
 * verified value, the same way #20 and #21 do.
 */
export type MeineBaTermineConfig = {
  listEndpoint: string;
};

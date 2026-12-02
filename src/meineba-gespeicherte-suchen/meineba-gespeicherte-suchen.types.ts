export type GespeicherteSuche = {
  id: string;
  name: string;
  query?: string;
  emailAlertsEnabled: boolean;
  createdAt?: string;
};

/**
 * Endpoint for the "Meine BA" gespeicherte Suchen backend. Undocumented
 * API per #27 — this library does not hardcode or guess it; the caller
 * supplies a verified value, the same way #20-#26 do.
 */
export type MeineBaGespeicherteSuchenConfig = {
  endpoint: string;
};

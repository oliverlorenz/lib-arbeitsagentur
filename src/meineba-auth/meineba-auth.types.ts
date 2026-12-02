export type MeineBaService =
  'postfach' | 'termine' | 'verlauf' | 'antraege' | 'leistungen' | 'jobsuche';

/**
 * The authorize/token endpoint URLs and client ID for one "Meine BA" web app.
 * These are undocumented, reverse-engineered-from-JS endpoints per #20 — this
 * library does not hardcode or guess them; the caller supplies verified values.
 */
export type MeineBaOidcConfig = {
  authorizationEndpoint: string;
  tokenEndpoint: string;
  clientId: string;
  redirectUri: string;
  scope?: string;
};

export type MeineBaOidcConfigs = Record<MeineBaService, MeineBaOidcConfig>;

export type LoginUrlResult = {
  url: string;
  codeVerifier: string;
  state: string;
};

export type MeineBaTokens = {
  accessToken: string;
  refreshToken?: string;
  expiresAt: string;
};

export type RawTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

import type { AxiosInstance } from 'axios';
import type {
  LoginUrlResult,
  MeineBaOidcConfigs,
  MeineBaService,
  MeineBaTokens,
  RawTokenResponse,
} from './meineba-auth.types.js';

export class MeineBaAuthService {
  public static createInstance(
    axios: AxiosInstance,
    configs: MeineBaOidcConfigs,
  ): MeineBaAuthService {
    return new MeineBaAuthService(axios, configs);
  }

  private static fromTokenResponse(raw: RawTokenResponse): MeineBaTokens {
    return {
      accessToken: raw.access_token,
      refreshToken: raw.refresh_token,
      expiresAt: new Date(Date.now() + raw.expires_in * 1000).toISOString(),
    };
  }

  private static generateRandomBase64Url(byteLength: number): string {
    const bytes = new Uint8Array(byteLength);
    crypto.getRandomValues(bytes);
    return MeineBaAuthService.toBase64Url(bytes);
  }

  private static async generateCodeChallenge(codeVerifier: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
    return MeineBaAuthService.toBase64Url(new Uint8Array(digest));
  }

  private static toBase64Url(bytes: Uint8Array): string {
    let binary = '';
    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly configs: MeineBaOidcConfigs,
  ) {}

  public async buildLoginUrl(service: MeineBaService): Promise<LoginUrlResult> {
    const config = this.configs[service];
    const codeVerifier = MeineBaAuthService.generateRandomBase64Url(32);
    const codeChallenge = await MeineBaAuthService.generateCodeChallenge(codeVerifier);
    const state = MeineBaAuthService.generateRandomBase64Url(16);

    const url = new URL(config.authorizationEndpoint);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', config.clientId);
    url.searchParams.set('redirect_uri', config.redirectUri);
    url.searchParams.set('scope', config.scope ?? 'openid');
    url.searchParams.set('state', state);
    url.searchParams.set('code_challenge', codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');

    return { url: url.toString(), codeVerifier, state };
  }

  public async exchangeCodeForTokens(
    service: MeineBaService,
    redirectUrl: string,
    codeVerifier: string,
  ): Promise<MeineBaTokens> {
    const config = this.configs[service];
    const code = new URL(redirectUrl).searchParams.get('code');
    if (code === null) {
      throw new Error('No authorization code found in redirectUrl');
    }

    const response = await this.axios.post<RawTokenResponse>(
      config.tokenEndpoint,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        code_verifier: codeVerifier,
      }).toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

    return MeineBaAuthService.fromTokenResponse(response.data);
  }
}

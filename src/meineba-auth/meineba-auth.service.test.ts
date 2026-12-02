import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MeineBaAuthService } from './meineba-auth.service.js';
import { mockAxios, mockOidcConfigs } from './meineba-auth.mocks.js';
import type { RawTokenResponse } from './meineba-auth.types.js';

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function expectedCodeChallenge(codeVerifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  return toBase64Url(new Uint8Array(digest));
}

describe('MeineBaAuthService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('buildLoginUrl', () => {
    test('builds an authorization URL with PKCE S256 challenge and state', async () => {
      const service = MeineBaAuthService.createInstance(mockAxios, mockOidcConfigs);

      const result = await service.buildLoginUrl('postfach');
      const url = new URL(result.url);

      expect(url.origin + url.pathname).toBe('https://meineba-postfach.invalid/oauth/authorize');
      expect(url.searchParams.get('response_type')).toBe('code');
      expect(url.searchParams.get('client_id')).toBe('postfach-client');
      expect(url.searchParams.get('redirect_uri')).toBe('https://app.invalid/callback/postfach');
      expect(url.searchParams.get('scope')).toBe('openid');
      expect(url.searchParams.get('code_challenge_method')).toBe('S256');
      expect(url.searchParams.get('state')).toBe(result.state);

      expect(url.searchParams.get('code_challenge')).toBe(
        await expectedCodeChallenge(result.codeVerifier),
      );
    });

    test('uses a custom scope when configured', async () => {
      const service = MeineBaAuthService.createInstance(mockAxios, {
        ...mockOidcConfigs,
        termine: { ...mockOidcConfigs.termine, scope: 'openid profile' },
      });

      const result = await service.buildLoginUrl('termine');
      const url = new URL(result.url);

      expect(url.searchParams.get('scope')).toBe('openid profile');
    });

    test('generates a different codeVerifier and state on every call', async () => {
      const service = MeineBaAuthService.createInstance(mockAxios, mockOidcConfigs);

      const first = await service.buildLoginUrl('postfach');
      const second = await service.buildLoginUrl('postfach');

      expect(first.codeVerifier).not.toBe(second.codeVerifier);
      expect(first.state).not.toBe(second.state);
    });
  });

  describe('exchangeCodeForTokens', () => {
    test('posts the authorization code and code_verifier to the token endpoint', async () => {
      const raw: RawTokenResponse = {
        access_token: 'access-123',
        refresh_token: 'refresh-456',
        expires_in: 3600,
      };
      mockAxios.post.mockResolvedValueOnce({ data: raw });
      const service = MeineBaAuthService.createInstance(mockAxios, mockOidcConfigs);

      const tokens = await service.exchangeCodeForTokens(
        'postfach',
        'https://app.invalid/callback/postfach?code=auth-code-1&state=xyz',
        'verifier-1',
      );

      expect(mockAxios.post).toHaveBeenCalledWith(
        'https://meineba-postfach.invalid/oauth/token',
        new URLSearchParams({
          grant_type: 'authorization_code',
          code: 'auth-code-1',
          redirect_uri: 'https://app.invalid/callback/postfach',
          client_id: 'postfach-client',
          code_verifier: 'verifier-1',
        }).toString(),
        expect.objectContaining({
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }),
      );
      expect(tokens.accessToken).toBe('access-123');
      expect(tokens.refreshToken).toBe('refresh-456');
      expect(new Date(tokens.expiresAt).getTime()).toBeGreaterThan(Date.now());
    });

    test('maps a response without a refresh token', async () => {
      const raw: RawTokenResponse = { access_token: 'access-only', expires_in: 60 };
      mockAxios.post.mockResolvedValueOnce({ data: raw });
      const service = MeineBaAuthService.createInstance(mockAxios, mockOidcConfigs);

      const tokens = await service.exchangeCodeForTokens(
        'postfach',
        'https://app.invalid/callback/postfach?code=auth-code-1',
        'verifier-1',
      );

      expect(tokens.refreshToken).toBeUndefined();
    });

    test('throws when the redirectUrl has no code parameter', async () => {
      const service = MeineBaAuthService.createInstance(mockAxios, mockOidcConfigs);

      await expect(
        service.exchangeCodeForTokens(
          'postfach',
          'https://app.invalid/callback/postfach?error=access_denied',
          'verifier-1',
        ),
      ).rejects.toThrow('No authorization code found in redirectUrl');
    });
  });
});

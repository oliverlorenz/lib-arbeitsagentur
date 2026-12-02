import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type { MeineBaOidcConfig, MeineBaOidcConfigs } from './meineba-auth.types.js';

export const mockAxios = mock<AxiosInstance>();

function configFor(service: string): MeineBaOidcConfig {
  return {
    authorizationEndpoint: `https://meineba-${service}.invalid/oauth/authorize`,
    tokenEndpoint: `https://meineba-${service}.invalid/oauth/token`,
    clientId: `${service}-client`,
    redirectUri: `https://app.invalid/callback/${service}`,
  };
}

export const mockOidcConfigs: MeineBaOidcConfigs = {
  postfach: configFor('postfach'),
  termine: configFor('termine'),
  verlauf: configFor('verlauf'),
  antraege: configFor('antraege'),
  leistungen: configFor('leistungen'),
  jobsuche: configFor('jobsuche'),
};

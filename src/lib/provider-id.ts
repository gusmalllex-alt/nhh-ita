/**
 * Client-side helpers for MOPH Health ID / Provider ID OAuth 2.0 flow.
 * Note: Client secrets are NEVER stored in frontend code; token exchange
 * and hcode (11018) verification run server-side in Google Apps Script.
 */

export type ProviderEnv = 'prd' | 'uat';

const HEALTH_ID_CONFIG: Record<ProviderEnv, { baseUrl: string; clientId: string }> = {
  prd: {
    baseUrl: 'https://moph.id.th',
    clientId: process.env.NEXT_PUBLIC_HEALTH_ID_PRD_CLIENT_ID || '019eca47-ca58-7deb-9feb-bd1f06956605',
  },
  uat: {
    baseUrl: 'https://uat-moph.id.th',
    clientId: process.env.NEXT_PUBLIC_HEALTH_ID_UAT_CLIENT_ID || '019eca47-a5e4-7bf3-bc6d-45fed747be13',
  },
};

const STATE_KEY = 'nhh_provider_oauth_state';
const ENV_KEY = 'nhh_provider_oauth_env';
const REDIRECT_KEY = 'nhh_provider_oauth_redirect';

export function getDefaultProviderEnv(): ProviderEnv {
  return process.env.NEXT_PUBLIC_PROVIDER_ENV === 'uat' ? 'uat' : 'prd';
}

export function getProviderRedirectUri(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

function generateSecureState(): string {
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function startProviderIdLogin(env: ProviderEnv = getDefaultProviderEnv()): void {
  if (typeof window === 'undefined') return;

  const config = HEALTH_ID_CONFIG[env];
  const redirectUri = getProviderRedirectUri();
  const state = generateSecureState();

  sessionStorage.setItem(STATE_KEY, state);
  sessionStorage.setItem(ENV_KEY, env);
  sessionStorage.setItem(REDIRECT_KEY, redirectUri);

  const authUrl = new URL(`${config.baseUrl}/oauth/redirect`);
  authUrl.searchParams.set('client_id', config.clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('state', state);

  window.location.assign(authUrl.toString());
}

export function consumeOAuthCallbackParams(returnedState: string | null): {
  valid: boolean;
  env: ProviderEnv;
  redirectUri: string;
} {
  if (typeof window === 'undefined') {
    return { valid: false, env: 'prd', redirectUri: '' };
  }

  const expectedState = sessionStorage.getItem(STATE_KEY);
  const storedEnv = (sessionStorage.getItem(ENV_KEY) as ProviderEnv | null) || getDefaultProviderEnv();
  const storedRedirect = sessionStorage.getItem(REDIRECT_KEY) || getProviderRedirectUri();

  sessionStorage.removeItem(STATE_KEY);
  sessionStorage.removeItem(ENV_KEY);
  sessionStorage.removeItem(REDIRECT_KEY);

  // If state was returned, it must match expectedState; if IdP omitted state, still require expectedState presence
  const isValid = Boolean(expectedState && (!returnedState || returnedState === expectedState));

  return {
    valid: isValid,
    env: storedEnv === 'uat' ? 'uat' : 'prd',
    redirectUri: storedRedirect,
  };
}

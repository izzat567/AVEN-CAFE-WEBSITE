import { ProviderIdentity, SocialProvider } from '../types';
import { AUTH_MODE, GOOGLE_CLIENT_ID } from './config';

type SimulatedPromptFn = (
  provider: SocialProvider,
  note?: string | null
) => Promise<{ name: string; email: string } | null>;

let simulatedPromptHandler: SimulatedPromptFn | null = null;

export function registerSimulatedAuthPrompt(handler: SimulatedPromptFn | null): void {
  simulatedPromptHandler = handler;
}

interface GoogleCredentialResponse {
  credential?: string;
}

interface GooglePromptMomentNotification {
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
  isDismissedMoment: () => boolean;
  getDismissedReason?: () => string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  prompt: (
    momentListener?: (notification: GooglePromptMomentNotification) => void
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let gsiLoadPromise: Promise<boolean> | null = null;

function isGoogleClientConfigured(): boolean {
  const id = GOOGLE_CLIENT_ID.trim();
  return id.length > 0 && id !== 'PASTE_YOUR_CLIENT_ID_HERE';
}

function loadGoogleIdentityScript(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve(true);
  }
  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_SRC}"]`
    );
    const timeoutId = window.setTimeout(() => {
      gsiLoadPromise = null;
      resolve(Boolean(window.google?.accounts?.id));
    }, 6000);

    const finish = (ok: boolean) => {
      window.clearTimeout(timeoutId);
      if (!ok) {
        gsiLoadPromise = null;
      }
      resolve(ok && Boolean(window.google?.accounts?.id));
    };

    if (existing) {
      existing.addEventListener('load', () => finish(true), { once: true });
      existing.addEventListener('error', () => finish(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

interface GoogleJwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
}

/**
 * Decodes a Google ID token (JWT) payload strictly in-memory on the client.
 * Never persists the raw token.
 */
export function decodeGoogleIdToken(token: string): GoogleJwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = window.atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const payload = JSON.parse(json) as GoogleJwtPayload;
    if (!payload || typeof payload !== 'object') return null;
    return payload;
  } catch {
    return null;
  }
}

type GoogleGsiAttempt =
  | { status: 'success'; identity: ProviderIdentity }
  | { status: 'cancelled' }
  | { status: 'fallback'; note: string }
  | { status: 'error'; message: string };

async function attemptGoogleGsi(): Promise<GoogleGsiAttempt> {
  if (!isGoogleClientConfigured()) {
    return {
      status: 'fallback',
      note: 'Google Client ID is not configured. Using simulated sign-in.',
    };
  }

  const loaded = await loadGoogleIdentityScript();
  const gsi = window.google?.accounts?.id;
  if (!loaded || !gsi) {
    return {
      status: 'fallback',
      note: 'Google Sign-In failed to load. Using simulated sign-in.',
    };
  }

  return new Promise<GoogleGsiAttempt>((resolve) => {
    let settled = false;
    const done = (result: GoogleGsiAttempt) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    try {
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID.trim(),
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: true,
        callback: (response) => {
          const token = response?.credential;
          if (!token) {
            done({ status: 'error', message: 'Google did not return an ID token.' });
            return;
          }
          const payload = decodeGoogleIdToken(token);
          if (
            !payload ||
            typeof payload.sub !== 'string' ||
            !payload.sub.trim() ||
            typeof payload.email !== 'string' ||
            !payload.email.includes('@')
          ) {
            done({
              status: 'error',
              message: 'Unable to read account details from Google ID token.',
            });
            return;
          }

          const normalizedEmail = payload.email.trim().toLowerCase();
          const fullName =
            payload.name?.trim() ||
            [payload.given_name, payload.family_name].filter(Boolean).join(' ').trim() ||
            normalizedEmail.split('@')[0];

          done({
            status: 'success',
            identity: {
              provider: 'google',
              providerId: payload.sub.trim(),
              email: normalizedEmail,
              name: fullName,
            },
          });
        },
      });

      gsi.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          done({
            status: 'fallback',
            note: 'Google Sign-In prompt is unavailable in this browser context. Using simulated sign-in.',
          });
          return;
        }
        if (notification.isDismissedMoment()) {
          const reason = notification.getDismissedReason?.();
          if (reason !== 'credential_returned') {
            done({ status: 'cancelled' });
          }
        }
      });
    } catch {
      done({
        status: 'fallback',
        note: 'Google Sign-In could not be initialized. Using simulated sign-in.',
      });
    }
  });
}

async function runSimulatedModal(
  provider: SocialProvider,
  note?: string | null
): Promise<ProviderIdentity | null> {
  if (!simulatedPromptHandler) {
    return null;
  }
  const result = await simulatedPromptHandler(provider, note);
  if (!result) {
    return null;
  }
  const normalizedEmail = result.email.trim().toLowerCase();
  return {
    provider,
    providerId: `sim_${provider}_${normalizedEmail}`,
    email: normalizedEmail,
    name: result.name.trim(),
  };
}

/**
 * Unified social auth-provider abstraction.
 * In AUTH_MODE === "google-real-apple-simulated":
 * - Google uses Google Identity Services credential flow and falls back to the simulated modal
 *   with an inline note if GOOGLE_CLIENT_ID is unconfigured/empty or loading fails.
 * - Apple uses the simulated modal.
 */
export async function signInWithProvider(
  provider: SocialProvider,
  options?: { onFallbackNote?: (note: string) => void }
): Promise<ProviderIdentity | null> {
  if (AUTH_MODE === 'google-real-apple-simulated' && provider === 'google') {
    const attempt = await attemptGoogleGsi();
    if (attempt.status === 'success') {
      return attempt.identity;
    }
    if (attempt.status === 'cancelled') {
      return null;
    }
    if (attempt.status === 'error') {
      throw new Error(attempt.message);
    }
    options?.onFallbackNote?.(attempt.note);
    return runSimulatedModal('google', attempt.note);
  }

  return runSimulatedModal(provider, null);
}

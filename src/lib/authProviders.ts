import { ProviderIdentity, SocialProvider } from '../types';
import { AUTH_MODE } from './config';

type SimulatedPromptFn = (
  provider: SocialProvider
) => Promise<{ name: string; email: string } | null>;

let simulatedPromptHandler: SimulatedPromptFn | null = null;

export function registerSimulatedAuthPrompt(handler: SimulatedPromptFn | null): void {
  simulatedPromptHandler = handler;
}

/**
 * Unified social auth-provider abstraction.
 * In AUTH_MODE === "simulated", prompts via the AVEN demo modal and returns a ProviderIdentity.
 */
export async function signInWithProvider(
  provider: SocialProvider
): Promise<ProviderIdentity | null> {
  if (AUTH_MODE === 'simulated') {
    if (!simulatedPromptHandler) {
      return null;
    }
    const result = await simulatedPromptHandler(provider);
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

  // Placeholder for future real OAuth integration when AUTH_MODE === 'oauth'
  throw new Error('Live OAuth is not configured in this environment.');
}

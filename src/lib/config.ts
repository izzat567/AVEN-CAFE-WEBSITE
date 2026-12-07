/**
 * Central application configuration constants.
 */

export type RequireLoginMode = 'add_to_cart' | 'checkout';
export type AuthMode = 'simulated' | 'oauth';

export const REQUIRE_LOGIN_FOR: RequireLoginMode = 'add_to_cart';
export const AUTH_MODE: AuthMode = 'simulated';

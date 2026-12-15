/**
 * Central application configuration constants.
 */

export type RequireLoginMode = 'add_to_cart' | 'checkout';
export type AuthMode = 'google-real-apple-simulated' | 'simulated';

export const REQUIRE_LOGIN_FOR: RequireLoginMode = 'add_to_cart';
export const AUTH_MODE: AuthMode = 'google-real-apple-simulated';
export const GOOGLE_CLIENT_ID = 'PASTE_YOUR_CLIENT_ID_HERE';

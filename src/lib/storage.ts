import { getMenuItemById } from '../data/catalog';
import {
  AuthProvider,
  PaymentMethod,
  PendingAdd,
  StoredCartItem,
  StoredMessage,
  StoredOrder,
  StoredSession,
  StoredUser,
} from '../types';
import { REQUIRE_LOGIN_FOR } from './config';

/**
 * Single source of truth for client-side persistence.
 * Enforces session checks at the data layer for cart & order operations.
 */

const DATA_VERSION = '2';

const KEYS = {
  VERSION: 'aven_data_version',
  USERS: 'aven_users',
  SESSION: 'aven_session',
  CART_PREFIX: 'aven_cart_',
  ORDERS: 'aven_orders',
  ORDER_SEQ: 'aven_order_seq',
  MESSAGES: 'aven_messages',
} as const;

const SESSION_KEYS = {
  FORGOT_EMAIL: 'aven_forgot_email',
  LAST_ORDER_NO: 'aven_last_order_no',
  LOGIN_FLASH: 'aven_login_flash',
  PENDING_ADD: 'aven_pending_add',
  SESSION_CART: 'aven_session_cart',
} as const;

function userCartKey(userId: string): string {
  return `${KEYS.CART_PREFIX}${userId}`;
}

function safeGetLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function safeRemoveLocal(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function safeGetSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore sessionStorage errors
  }
}

function safeRemoveSession(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore sessionStorage errors
  }
}

function readJson<T>(key: string, fallback: T): T {
  const raw = safeGetLocal(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    safeSetLocal(key, JSON.stringify(value));
  } catch {
    // Ignore serialization errors
  }
}

function readSessionJson<T>(key: string, fallback: T): T {
  const raw = safeGetSession(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeSessionJson<T>(key: string, value: T): void {
  try {
    safeSetSession(key, JSON.stringify(value));
  } catch {
    // Ignore serialization errors
  }
}

function wipeAllAvenSessionKeys(): void {
  try {
    const toDelete: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const key = window.sessionStorage.key(i);
      if (key && key.startsWith('aven_')) {
        toDelete.push(key);
      }
    }
    toDelete.forEach((key) => safeRemoveSession(key));
  } catch {
    // Ignore
  }
}

function wipeAllAvenLocalKeys(): void {
  try {
    const toDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('aven_')) {
        toDelete.push(key);
      }
    }
    toDelete.forEach((key) => safeRemoveLocal(key));
  } catch {
    // Ignore
  }
}

/**
 * Initialize storage on app start.
 * If aven_data_version is missing or !== "2", wipe every key starting with "aven_"
 * and set aven_data_version = "2".
 */
export function initStorage(): void {
  try {
    const version = safeGetLocal(KEYS.VERSION);
    if (version !== DATA_VERSION) {
      wipeAllAvenLocalKeys();
      wipeAllAvenSessionKeys();
      safeSetLocal(KEYS.VERSION, DATA_VERSION);
    }
  } catch {
    // Ignore if localStorage is unavailable
  }
}

export function resetAllData(): void {
  wipeAllAvenLocalKeys();
  wipeAllAvenSessionKeys();
  safeSetLocal(KEYS.VERSION, DATA_VERSION);
}

// Users
function normalizeUser(raw: StoredUser): StoredUser {
  const providers: AuthProvider[] = Array.isArray(raw.providers)
    ? raw.providers
    : raw.passwordHash
      ? ['password']
      : [];
  return {
    ...raw,
    email: raw.email.trim().toLowerCase(),
    providers,
  };
}

export function getUsers(): StoredUser[] {
  const list = readJson<StoredUser[]>(KEYS.USERS, []);
  if (!Array.isArray(list)) return [];
  return list.map(normalizeUser);
}

export function saveUsers(users: StoredUser[]): void {
  writeJson(KEYS.USERS, users.map(normalizeUser));
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return getUsers().find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(id: string): StoredUser | undefined {
  return getUsers().find((u) => u.id === id);
}

// Session
export function getSession(): StoredSession | null {
  const session = readJson<StoredSession | null>(KEYS.SESSION, null);
  if (!session || typeof session.userId !== 'string') return null;
  return session;
}

export function getSessionUser(): StoredUser | null {
  const session = getSession();
  if (!session) return null;
  const user = findUserById(session.userId);
  if (!user) {
    clearSession();
    return null;
  }
  return user;
}

export function setSession(session: StoredSession): void {
  writeJson(KEYS.SESSION, session);
}

export function clearSession(): void {
  safeRemoveLocal(KEYS.SESSION);
}

// Cart (per-user in localStorage; optional session-only guest cart only when REQUIRE_LOGIN_FOR === 'checkout')
function sanitizeCartItems(items: unknown): StoredCartItem[] {
  if (!Array.isArray(items)) return [];
  const result: StoredCartItem[] = [];
  for (const entry of items) {
    if (
      entry &&
      typeof entry === 'object' &&
      typeof (entry as StoredCartItem).id === 'string' &&
      typeof (entry as StoredCartItem).qty === 'number' &&
      (entry as StoredCartItem).qty > 0 &&
      getMenuItemById((entry as StoredCartItem).id)
    ) {
      result.push({
        id: (entry as StoredCartItem).id,
        qty: Math.min(20, Math.max(1, Math.floor((entry as StoredCartItem).qty))),
      });
    }
  }
  return result;
}

export function getSessionCart(): StoredCartItem[] {
  if (REQUIRE_LOGIN_FOR !== 'checkout') return [];
  return sanitizeCartItems(readSessionJson<StoredCartItem[]>(SESSION_KEYS.SESSION_CART, []));
}

export function clearSessionCart(): void {
  safeRemoveSession(SESSION_KEYS.SESSION_CART);
}

export function getCart(): StoredCartItem[] {
  const sessionUser = getSessionUser();
  if (!sessionUser) {
    if (REQUIRE_LOGIN_FOR === 'checkout') {
      return getSessionCart();
    }
    return [];
  }
  return sanitizeCartItems(readJson<StoredCartItem[]>(userCartKey(sessionUser.id), []));
}

export type CartMutationResult =
  | { ok: true; items: StoredCartItem[] }
  | { ok: false; error: string };

export function addToCart(itemId: string, qty = 1): CartMutationResult {
  const menuItem = getMenuItemById(itemId);
  if (!menuItem) {
    return { ok: false, error: 'Menu item not found.' };
  }

  const addQty = Math.min(20, Math.max(1, Math.floor(qty)));
  const sessionUser = getSessionUser();

  if (!sessionUser) {
    if (REQUIRE_LOGIN_FOR === 'checkout') {
      const current = getSessionCart();
      const existing = current.find((c) => c.id === itemId);
      const next = existing
        ? current.map((c) =>
            c.id === itemId ? { ...c, qty: Math.min(20, c.qty + addQty) } : c
          )
        : [...current, { id: itemId, qty: addQty }];
      writeSessionJson(SESSION_KEYS.SESSION_CART, next);
      return { ok: true, items: next };
    }
    return { ok: false, error: 'Log in or create an account to place your order.' };
  }

  const current = sanitizeCartItems(
    readJson<StoredCartItem[]>(userCartKey(sessionUser.id), [])
  );
  const existing = current.find((c) => c.id === itemId);
  const next = existing
    ? current.map((c) =>
        c.id === itemId ? { ...c, qty: Math.min(20, c.qty + addQty) } : c
      )
    : [...current, { id: itemId, qty: addQty }];

  writeJson(userCartKey(sessionUser.id), next);
  return { ok: true, items: next };
}

export function updateCartItemQty(itemId: string, delta: number): CartMutationResult {
  const sessionUser = getSessionUser();
  if (!sessionUser) {
    if (REQUIRE_LOGIN_FOR === 'checkout') {
      const current = getSessionCart();
      const next = current.map((c) =>
        c.id === itemId
          ? { ...c, qty: Math.min(20, Math.max(1, c.qty + delta)) }
          : c
      );
      writeSessionJson(SESSION_KEYS.SESSION_CART, next);
      return { ok: true, items: next };
    }
    return { ok: false, error: 'Authentication required.' };
  }

  const current = sanitizeCartItems(
    readJson<StoredCartItem[]>(userCartKey(sessionUser.id), [])
  );
  const next = current.map((c) =>
    c.id === itemId
      ? { ...c, qty: Math.min(20, Math.max(1, c.qty + delta)) }
      : c
  );
  writeJson(userCartKey(sessionUser.id), next);
  return { ok: true, items: next };
}

export function removeCartItem(itemId: string): CartMutationResult {
  const sessionUser = getSessionUser();
  if (!sessionUser) {
    if (REQUIRE_LOGIN_FOR === 'checkout') {
      const current = getSessionCart();
      const next = current.filter((c) => c.id !== itemId);
      writeSessionJson(SESSION_KEYS.SESSION_CART, next);
      return { ok: true, items: next };
    }
    return { ok: false, error: 'Authentication required.' };
  }

  const current = sanitizeCartItems(
    readJson<StoredCartItem[]>(userCartKey(sessionUser.id), [])
  );
  const next = current.filter((c) => c.id !== itemId);
  writeJson(userCartKey(sessionUser.id), next);
  return { ok: true, items: next };
}

export function mergeSessionCartIntoUserCart(userId: string): StoredCartItem[] {
  const sessionCart = getSessionCart();
  const userCart = sanitizeCartItems(readJson<StoredCartItem[]>(userCartKey(userId), []));
  if (sessionCart.length === 0) {
    return userCart;
  }

  const mergedMap = new Map<string, number>();
  for (const item of userCart) {
    mergedMap.set(item.id, item.qty);
  }
  for (const item of sessionCart) {
    const existing = mergedMap.get(item.id) ?? 0;
    mergedMap.set(item.id, Math.min(20, existing + item.qty));
  }

  const merged: StoredCartItem[] = Array.from(mergedMap.entries()).map(([id, qty]) => ({
    id,
    qty,
  }));
  writeJson(userCartKey(userId), merged);
  clearSessionCart();
  return merged;
}

// Orders (strictly scoped to logged-in user)
function readAllStoredOrders(): StoredOrder[] {
  const orders = readJson<StoredOrder[]>(KEYS.ORDERS, []);
  if (!Array.isArray(orders)) return [];
  return orders.filter((o) => o && typeof o.userId === 'string' && o.userId.length > 0);
}

export function getOrders(): StoredOrder[] {
  const sessionUser = getSessionUser();
  if (!sessionUser) return [];
  return readAllStoredOrders().filter((o) => o.userId === sessionUser.id);
}

export function getNextOrderNo(): string {
  const current = readJson<number>(KEYS.ORDER_SEQ, 0);
  const next = (typeof current === 'number' && !Number.isNaN(current) ? current : 0) + 1;
  writeJson(KEYS.ORDER_SEQ, next);
  return `AV-${String(next).padStart(4, '0')}`;
}

export interface PlaceOrderInput {
  name: string;
  phone: string;
  pickupTimeISO: string;
  instructions?: string;
  payment: PaymentMethod;
}

export type PlaceOrderResult =
  | { ok: true; order: StoredOrder; updatedUser: StoredUser }
  | { ok: false; error: string };

export function placeOrder(input: PlaceOrderInput): PlaceOrderResult {
  const sessionUser = getSessionUser();
  if (!sessionUser) {
    return { ok: false, error: 'Log in or create an account to place your order.' };
  }

  const userCart = sanitizeCartItems(
    readJson<StoredCartItem[]>(userCartKey(sessionUser.id), [])
  );
  if (userCart.length === 0) {
    return { ok: false, error: 'Your cart is empty.' };
  }

  const trimmedName = input.name.trim();
  const trimmedPhone = input.phone.trim();
  if (!trimmedName || !trimmedPhone) {
    return { ok: false, error: 'Name and phone number are required.' };
  }

  const lineItems = userCart
    .map((entry) => {
      const menuItem = getMenuItemById(entry.id);
      if (!menuItem) return null;
      return {
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        qty: entry.qty,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (lineItems.length === 0) {
    return { ok: false, error: 'Your cart is empty.' };
  }

  const total = lineItems.reduce((sum, li) => sum + li.price * li.qty, 0);
  const orderNo = getNextOrderNo();

  const newOrder: StoredOrder = {
    orderNo,
    userId: sessionUser.id,
    items: lineItems,
    total,
    name: trimmedName,
    phone: trimmedPhone,
    pickupTime: input.pickupTimeISO,
    payment: input.payment,
    createdAt: new Date().toISOString(),
    status: 'Received',
    instructions: input.instructions?.trim() || undefined,
  };

  const existingOrders = readAllStoredOrders();
  writeJson(KEYS.ORDERS, [newOrder, ...existingOrders]);
  setLastOrderNo(orderNo);
  writeJson(userCartKey(sessionUser.id), []);

  // If social/user account has no saved phone yet, persist it to their profile on first order
  let updatedUser = sessionUser;
  if (!sessionUser.phone || !sessionUser.phone.trim()) {
    updatedUser = { ...sessionUser, phone: trimmedPhone };
    const users = getUsers().map((u) => (u.id === sessionUser.id ? updatedUser : u));
    saveUsers(users);
  }

  return { ok: true, order: newOrder, updatedUser };
}

export function getLastOrderForCurrentUser(): StoredOrder | null {
  const sessionUser = getSessionUser();
  if (!sessionUser) return null;
  const lastNo = getLastOrderNo();
  if (!lastNo) return null;
  return (
    readAllStoredOrders().find(
      (o) => o.orderNo === lastNo && o.userId === sessionUser.id
    ) ?? null
  );
}

// Contact Messages
export function getMessages(): StoredMessage[] {
  const msgs = readJson<StoredMessage[]>(KEYS.MESSAGES, []);
  return Array.isArray(msgs) ? msgs : [];
}

export function appendMessage(msg: StoredMessage): void {
  const existing = getMessages();
  writeJson(KEYS.MESSAGES, [msg, ...existing]);
}

// SessionStorage helpers for auth/cart/confirmation flows
export function getForgotEmail(): string | null {
  return safeGetSession(SESSION_KEYS.FORGOT_EMAIL);
}

export function setForgotEmail(email: string): void {
  safeSetSession(SESSION_KEYS.FORGOT_EMAIL, email.trim().toLowerCase());
}

export function clearForgotEmail(): void {
  safeRemoveSession(SESSION_KEYS.FORGOT_EMAIL);
}

export function getLastOrderNo(): string | null {
  return safeGetSession(SESSION_KEYS.LAST_ORDER_NO);
}

export function setLastOrderNo(orderNo: string): void {
  safeSetSession(SESSION_KEYS.LAST_ORDER_NO, orderNo);
}

export function clearLastOrderNo(): void {
  safeRemoveSession(SESSION_KEYS.LAST_ORDER_NO);
}

export function getLoginFlash(): string | null {
  return safeGetSession(SESSION_KEYS.LOGIN_FLASH);
}

export function setLoginFlash(msg: string): void {
  safeSetSession(SESSION_KEYS.LOGIN_FLASH, msg);
}

export function clearLoginFlash(): void {
  safeRemoveSession(SESSION_KEYS.LOGIN_FLASH);
}

export function getPendingAdd(): PendingAdd | null {
  const parsed = readSessionJson<PendingAdd | null>(SESSION_KEYS.PENDING_ADD, null);
  if (
    !parsed ||
    typeof parsed.id !== 'string' ||
    typeof parsed.qty !== 'number' ||
    parsed.qty <= 0 ||
    !getMenuItemById(parsed.id)
  ) {
    return null;
  }
  return { id: parsed.id, qty: Math.min(20, Math.max(1, Math.floor(parsed.qty))) };
}

export function setPendingAdd(pending: PendingAdd): void {
  writeSessionJson(SESSION_KEYS.PENDING_ADD, pending);
}

export function clearPendingAdd(): void {
  safeRemoveSession(SESSION_KEYS.PENDING_ADD);
}

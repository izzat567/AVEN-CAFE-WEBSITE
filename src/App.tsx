import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SocialSignInModal } from './components/SocialSignInModal';
import { Toast } from './components/Toast';
import { getMenuItemById } from './data/catalog';
import { generateId, generateSalt, hashPassword, verifyPassword } from './lib/auth';
import { registerSimulatedAuthPrompt, signInWithProvider } from './lib/authProviders';
import { REQUIRE_LOGIN_FOR } from './lib/config';
import {
  addToCart,
  clearLastOrderNo,
  clearPendingAdd,
  clearSession,
  clearSessionCart,
  findUserByEmail,
  findUserById,
  getCart,
  getLastOrderForCurrentUser,
  getOrders,
  getPendingAdd,
  getSessionUser,
  getUsers,
  initStorage,
  mergeSessionCartIntoUserCart,
  placeOrder,
  removeCartItem,
  saveUsers,
  setPendingAdd,
  setSession,
  updateCartItemQty,
} from './lib/storage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MenuPage } from './pages/MenuPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import {
  CartItem,
  MenuItem,
  PageRoute,
  PaymentMethod,
  PublicUser,
  SocialProvider,
  StoredCartItem,
  StoredOrder,
  StoredUser,
} from './types';

// Initialize versioned storage before reading any state
initStorage();

const ROUTE_TO_PATH: Record<PageRoute, string> = {
  home: '/',
  menu: '/menu',
  cart: '/cart',
  checkout: '/checkout',
  confirmation: '/confirmation',
  contact: '/contact',
  login: '/login',
  register: '/register',
  'forgot-password': '/forgot-password',
  profile: '/profile',
};

const VALID_RETURN_ROUTES = new Set<PageRoute>([
  'home',
  'menu',
  'cart',
  'checkout',
  'confirmation',
  'contact',
  'profile',
]);

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    providers: u.providers,
    hasPassword: Boolean(u.passwordHash && u.salt),
    createdAt: u.createdAt,
  };
}

function hydrateSessionUser(): PublicUser | null {
  const user = getSessionUser();
  return user ? toPublicUser(user) : null;
}

function parseHash(): { route: PageRoute; returnTo: PageRoute | null } {
  const rawHash = window.location.hash || '#/';
  const stripped = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const [pathPart, queryPart] = stripped.split('?');
  const normalizedPath = (pathPart || '/').toLowerCase().replace(/\/+$/, '') || '/';

  let route: PageRoute = 'home';
  const entry = (Object.entries(ROUTE_TO_PATH) as [PageRoute, string][]).find(
    ([, p]) => p === normalizedPath
  );
  if (entry) {
    route = entry[0];
  } else if (normalizedPath === '') {
    route = 'home';
  }

  let returnTo: PageRoute | null = null;
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const rt = params.get('returnTo') as PageRoute | null;
    if (rt && VALID_RETURN_ROUTES.has(rt)) {
      returnTo = rt;
    }
  }

  return { route, returnTo };
}

function buildHash(route: PageRoute, returnTo?: PageRoute | null): string {
  const path = ROUTE_TO_PATH[route] ?? '/';
  if (returnTo && VALID_RETURN_ROUTES.has(returnTo)) {
    return `#${path}?returnTo=${encodeURIComponent(returnTo)}`;
  }
  return `#${path}`;
}

export default function App() {
  const [storedCart, setStoredCart] = useState<StoredCartItem[]>(() => getCart());
  const [orders, setOrders] = useState<StoredOrder[]>(() => getOrders());
  const [user, setUser] = useState<PublicUser | null>(() => hydrateSessionUser());
  const [routeState, setRouteState] = useState<{ route: PageRoute; returnTo: PageRoute | null }>(
    () => parseHash()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Simulated Google / Apple sign-in modal state
  const [socialModalProvider, setSocialModalProvider] = useState<SocialProvider | null>(null);
  const [socialModalNote, setSocialModalNote] = useState<string | null>(null);
  const [socialFallbackNote, setSocialFallbackNote] = useState<string | null>(null);
  const socialResolverRef = useRef<((val: { name: string; email: string } | null) => void) | null>(
    null
  );

  useEffect(() => {
    registerSimulatedAuthPrompt((provider, note) => {
      return new Promise((resolve) => {
        if (socialResolverRef.current) {
          socialResolverRef.current(null);
        }
        socialResolverRef.current = resolve;
        setSocialModalNote(note ?? null);
        setSocialModalProvider(provider);
      });
    });

    return () => {
      registerSimulatedAuthPrompt(null);
      if (socialResolverRef.current) {
        socialResolverRef.current(null);
        socialResolverRef.current = null;
      }
    };
  }, []);

  const handleSocialModalSubmit = (details: { name: string; email: string }) => {
    setSocialModalProvider(null);
    setSocialModalNote(null);
    const resolve = socialResolverRef.current;
    socialResolverRef.current = null;
    resolve?.(details);
  };

  const handleSocialModalCancel = () => {
    setSocialModalProvider(null);
    setSocialModalNote(null);
    const resolve = socialResolverRef.current;
    socialResolverRef.current = null;
    resolve?.(null);
  };

  const cart: CartItem[] = useMemo(() => {
    const hydrated: CartItem[] = [];
    for (const entry of storedCart) {
      const item = getMenuItemById(entry.id);
      if (item && entry.qty > 0) {
        hydrated.push({ item, quantity: Math.min(20, Math.max(1, entry.qty)) });
      }
    }
    return hydrated;
  }, [storedCart]);

  const confirmationOrder: StoredOrder | null = useMemo(() => {
    if (!user) return null;
    return getLastOrderForCurrentUser();
  }, [user, orders, routeState.route]);

  const resolveGuardedRoute = useCallback(
    (
      requested: PageRoute,
      returnTo: PageRoute | null,
      currentUser: PublicUser | null,
      currentCartLen: number,
      hasConfirmationOrder: boolean
    ): { route: PageRoute; returnTo: PageRoute | null } => {
      if (!currentUser) {
        if (REQUIRE_LOGIN_FOR === 'add_to_cart') {
          if (
            requested === 'cart' ||
            requested === 'checkout' ||
            requested === 'confirmation' ||
            requested === 'profile'
          ) {
            return { route: 'login', returnTo: requested };
          }
        } else {
          if (
            requested === 'checkout' ||
            requested === 'confirmation' ||
            requested === 'profile'
          ) {
            return { route: 'login', returnTo: requested };
          }
        }
      }

      if ((requested === 'login' || requested === 'register') && currentUser) {
        return { route: returnTo || 'profile', returnTo: null };
      }
      if (requested === 'checkout' && currentCartLen === 0) {
        return { route: 'cart', returnTo: null };
      }
      if (requested === 'confirmation' && !hasConfirmationOrder) {
        return { route: 'menu', returnTo: null };
      }
      return { route: requested, returnTo };
    },
    []
  );

  // Sync URL hash and apply route guards
  const navigate = useCallback(
    (nextRoute: PageRoute, options?: { returnTo?: PageRoute }) => {
      const resolved = resolveGuardedRoute(
        nextRoute,
        options?.returnTo ?? null,
        user,
        cart.length,
        Boolean(confirmationOrder)
      );
      const nextHash = buildHash(resolved.route, resolved.returnTo);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setSocialFallbackNote(null);
      setRouteState(resolved);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [resolveGuardedRoute, user, cart.length, confirmationOrder]
  );

  // Apply initial guard on mount & listen to hashchange
  useEffect(() => {
    const applyFromHash = () => {
      const parsed = parseHash();
      const resolved = resolveGuardedRoute(
        parsed.route,
        parsed.returnTo,
        user,
        cart.length,
        Boolean(confirmationOrder)
      );
      const expectedHash = buildHash(resolved.route, resolved.returnTo);
      if (window.location.hash !== expectedHash) {
        window.history.replaceState(null, '', expectedHash);
      }
      setRouteState(resolved);
    };

    applyFromHash();
    window.addEventListener('hashchange', applyFromHash);
    return () => window.removeEventListener('hashchange', applyFromHash);
  }, [resolveGuardedRoute, user, cart.length, confirmationOrder]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const finalizePostAuth = useCallback(
    (authenticatedUser: StoredUser) => {
      setSession({ userId: authenticatedUser.id });
      const pub = toPublicUser(authenticatedUser);

      if (REQUIRE_LOGIN_FOR === 'checkout') {
        mergeSessionCartIntoUserCart(authenticatedUser.id);
      }

      const pending = getPendingAdd();
      let toastItemName: string | null = null;
      if (pending) {
        const res = addToCart(pending.id, pending.qty);
        clearPendingAdd();
        if (res.ok) {
          toastItemName = getMenuItemById(pending.id)?.name ?? null;
        }
      }

      const nextCart = getCart();
      const nextOrders = getOrders();
      const hasLastOrder = Boolean(getLastOrderForCurrentUser());

      setUser(pub);
      setStoredCart(nextCart);
      setOrders(nextOrders);
      setSocialFallbackNote(null);

      const requestedDest = routeState.returnTo || (pending ? 'menu' : 'profile');
      const resolved = resolveGuardedRoute(
        requestedDest,
        null,
        pub,
        nextCart.length,
        hasLastOrder
      );
      const nextHash = buildHash(resolved.route, resolved.returnTo);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRouteState(resolved);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (toastItemName) {
        showToast(`${toastItemName} added to cart`);
      }
    },
    [resolveGuardedRoute, routeState.returnTo, showToast]
  );

  const handleAddToCart = (item: MenuItem) => {
    const activeSessionUser = getSessionUser();
    if (!activeSessionUser && REQUIRE_LOGIN_FOR === 'add_to_cart') {
      setPendingAdd({ id: item.id, qty: 1 });
      navigate('login', { returnTo: routeState.route });
      return;
    }

    const res = addToCart(item.id, 1);
    if (!res.ok) {
      setPendingAdd({ id: item.id, qty: 1 });
      setUser(null);
      setStoredCart([]);
      setOrders([]);
      navigate('login', { returnTo: routeState.route });
      return;
    }

    setStoredCart(res.items);
    showToast(`${item.name} added to cart`);
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    const res = updateCartItemQty(itemId, delta);
    if (!res.ok) {
      setUser(null);
      setStoredCart([]);
      setOrders([]);
      navigate('login', { returnTo: 'cart' });
      return;
    }
    setStoredCart(res.items);
  };

  const handleRemoveItem = (itemId: string) => {
    const res = removeCartItem(itemId);
    if (!res.ok) {
      setUser(null);
      setStoredCart([]);
      setOrders([]);
      navigate('login', { returnTo: 'cart' });
      return;
    }
    setStoredCart(res.items);
  };

  const handlePlaceOrder = (details: {
    name: string;
    phone: string;
    pickupTimeISO: string;
    instructions: string;
    payment: PaymentMethod;
  }): string | null => {
    const res = placeOrder(details);
    if (!res.ok) {
      if (!getSessionUser()) {
        setUser(null);
        setStoredCart([]);
        setOrders([]);
        navigate('login', { returnTo: 'checkout' });
      }
      return res.error;
    }

    setUser(toPublicUser(res.updatedUser));
    setOrders(getOrders());
    setStoredCart(getCart());

    const nextHash = buildHash('confirmation');
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRouteState({ route: 'confirmation', returnTo: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return null;
  };

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    const found = findUserByEmail(email);
    if (!found) {
      return 'Incorrect email or password.';
    }
    if (!found.passwordHash || !found.salt) {
      return 'This account uses Google or Apple sign-in. Please use that button.';
    }
    const valid = await verifyPassword(password, found.salt, found.passwordHash);
    if (!valid) {
      return 'Incorrect email or password.';
    }
    finalizePostAuth(found);
    return null;
  };

  const handleRegister = async (details: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<string | null> => {
    const existing = findUserByEmail(details.email);
    if (existing) {
      return 'An account with this email already exists.';
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(details.password, salt);
    const newUser: StoredUser = {
      id: generateId(),
      name: details.name,
      email: details.email.trim().toLowerCase(),
      phone: details.phone,
      providers: ['password'],
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...getUsers(), newUser];
    saveUsers(updatedUsers);
    finalizePostAuth(newUser);
    return null;
  };

  const handleSocialSignIn = async (provider: SocialProvider): Promise<string | null> => {
    setSocialFallbackNote(null);
    const identity = await signInWithProvider(provider, {
      onFallbackNote: (note) => setSocialFallbackNote(note),
    });
    if (!identity) {
      return null;
    }

    const existing = findUserByEmail(identity.email);
    let targetUser: StoredUser;
    if (existing) {
      const nextProviders = existing.providers.includes(identity.provider)
        ? existing.providers
        : [...existing.providers, identity.provider];
      targetUser = {
        ...existing,
        name: existing.name || identity.name,
        providers: nextProviders,
        providerId: identity.providerId,
        providerIds: {
          ...(existing.providerIds ?? {}),
          [identity.provider]: identity.providerId,
        },
      };
      const updatedUsers = getUsers().map((u) => (u.id === targetUser.id ? targetUser : u));
      saveUsers(updatedUsers);
    } else {
      targetUser = {
        id: generateId(),
        name: identity.name,
        email: identity.email.trim().toLowerCase(),
        providers: [identity.provider],
        providerId: identity.providerId,
        providerIds: {
          [identity.provider]: identity.providerId,
        },
        createdAt: new Date().toISOString(),
      };
      saveUsers([...getUsers(), targetUser]);
    }

    finalizePostAuth(targetUser);
    return null;
  };

  const handleLogout = () => {
    clearSession();
    clearPendingAdd();
    clearLastOrderNo();
    clearSessionCart();
    setUser(null);
    setStoredCart([]);
    setOrders([]);
    const nextHash = buildHash('home');
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRouteState({ route: 'home', returnTo: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (details: { name: string; phone?: string }) => {
    if (!user) return;
    const cleanPhone = details.phone?.trim() || undefined;
    const users = getUsers().map((u) =>
      u.id === user.id ? { ...u, name: details.name, phone: cleanPhone } : u
    );
    saveUsers(users);
    setUser({ ...user, name: details.name, phone: cleanPhone });
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<string | null> => {
    if (!user) return 'You must be logged in.';
    const stored = findUserById(user.id);
    if (!stored) return 'Account not found.';
    if (!stored.passwordHash || !stored.salt) {
      return 'Your account uses Google/Apple sign-in. Password is managed by your provider.';
    }
    const matches = await verifyPassword(currentPassword, stored.salt, stored.passwordHash);
    if (!matches) {
      return 'Current password is incorrect.';
    }
    const newSalt = generateSalt();
    const newHash = await hashPassword(newPassword, newSalt);
    const users = getUsers().map((u) =>
      u.id === user.id ? { ...u, salt: newSalt, passwordHash: newHash } : u
    );
    saveUsers(users);
    return null;
  };

  const totalCartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const currentRoute = routeState.route;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        currentRoute={currentRoute}
        onNavigate={(r) => navigate(r)}
        cartCount={totalCartCount}
        user={user}
        onLogout={handleLogout}
      />

      {toastMessage && (
        <Toast
          message={toastMessage}
          onViewCart={() => {
            setToastMessage(null);
            navigate('cart');
          }}
          onDismiss={() => setToastMessage(null)}
        />
      )}

      <SocialSignInModal
        provider={socialModalProvider}
        note={socialModalNote}
        onSubmit={handleSocialModalSubmit}
        onCancel={handleSocialModalCancel}
      />

      <main
        className={`w-full flex-1 bg-surface ${
          currentRoute === 'login' ||
          currentRoute === 'register' ||
          currentRoute === 'forgot-password' ||
          currentRoute === 'confirmation'
            ? ''
            : 'pt-20'
        }`}
      >
        {currentRoute === 'home' && (
          <HomePage
            onNavigate={(r) => navigate(r)}
            onAddToCart={handleAddToCart}
            cart={cart}
          />
        )}
        {currentRoute === 'menu' && (
          <MenuPage
            onNavigate={(r) => navigate(r)}
            onAddToCart={handleAddToCart}
            cart={cart}
          />
        )}
        {currentRoute === 'cart' && (
          <CartPage
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onNavigate={(r) => navigate(r)}
          />
        )}
        {currentRoute === 'checkout' && user && cart.length > 0 && (
          <CheckoutPage
            cart={cart}
            user={user}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'confirmation' && user && confirmationOrder && (
          <OrderConfirmationPage
            order={confirmationOrder}
            user={user}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'contact' && <ContactPage onNavigate={(r) => navigate(r)} />}
        {currentRoute === 'login' && (
          <LoginPage
            onNavigate={navigate}
            onLogin={handleLogin}
            onSocialSignIn={handleSocialSignIn}
            returnTo={routeState.returnTo}
            socialNote={socialFallbackNote}
          />
        )}
        {currentRoute === 'register' && (
          <RegisterPage
            onNavigate={navigate}
            onRegister={handleRegister}
            onSocialSignIn={handleSocialSignIn}
            returnTo={routeState.returnTo}
            socialNote={socialFallbackNote}
          />
        )}
        {currentRoute === 'forgot-password' && (
          <ForgotPasswordPage onNavigate={(r) => navigate(r)} />
        )}
        {currentRoute === 'profile' && user && (
          <ProfilePage
            user={user}
            orders={orders}
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
            onLogout={handleLogout}
            onAddToCart={handleAddToCart}
            onNavigate={(r) => navigate(r)}
          />
        )}
      </main>

      <Footer onNavigate={(r) => navigate(r)} />
    </div>
  );
}

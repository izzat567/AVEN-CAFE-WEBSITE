import React, { useState } from 'react';
import { PageRoute, PublicUser } from '../types';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
  user: PublicUser | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  cartCount,
  user,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const firstName = user ? user.name.trim().split(/\s+/)[0] || 'Profile' : '';

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  const handleLogoutClick = () => {
    setMobileOpen(false);
    onLogout();
  };

  const navLinkClass = (isActive: boolean) =>
    `font-button-text text-button-text uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-1 focus-visible:outline-2 focus-visible:outline-primary ${
      isActive
        ? 'text-primary font-bold border-b-2 border-tertiary-fixed-dim'
        : 'text-on-surface-variant hover:text-secondary border-b-2 border-transparent'
    }`;

  return (
    <header className="sticky top-0 w-full z-50 bg-surface-container shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-7xl mx-auto px-margin md:px-margin-desktop flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-space-sm group text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary rounded-lg cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-surface-container shrink-0">
            <span className="material-symbols-outlined text-headline-sm">eco</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-primary tracking-[0.25em] leading-none uppercase">
              Λ V E N
            </span>
            <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.18em] mt-1">
              Coffee &amp; Pastry
            </span>
          </div>
        </button>

        {/* Navigation & Cart */}
        <div className="flex items-center gap-space-md md:gap-space-lg shrink-0">
          <nav
            className="hidden sm:flex items-center gap-space-md md:gap-space-lg"
            aria-label="Primary Navigation"
          >
            <button
              type="button"
              onClick={() => handleNav('home')}
              aria-current={currentRoute === 'home' ? 'page' : undefined}
              className={navLinkClass(currentRoute === 'home')}
            >
              HOME
            </button>
            <button
              type="button"
              onClick={() => handleNav('menu')}
              aria-current={currentRoute === 'menu' ? 'page' : undefined}
              className={navLinkClass(currentRoute === 'menu')}
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              aria-current={currentRoute === 'contact' ? 'page' : undefined}
              className={navLinkClass(currentRoute === 'contact')}
            >
              CONTACT
            </button>

            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('profile')}
                  aria-current={currentRoute === 'profile' ? 'page' : undefined}
                  className={navLinkClass(currentRoute === 'profile')}
                >
                  {firstName}
                </button>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className={navLinkClass(false)}
                >
                  LOG OUT
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('login')}
                aria-current={
                  currentRoute === 'login' ||
                  currentRoute === 'register' ||
                  currentRoute === 'forgot-password'
                    ? 'page'
                    : undefined
                }
                className={navLinkClass(
                  currentRoute === 'login' ||
                    currentRoute === 'register' ||
                    currentRoute === 'forgot-password'
                )}
              >
                LOGIN
              </button>
            )}
          </nav>

          <div className="flex items-center gap-space-sm md:gap-space-md shrink-0">
            <button
              type="button"
              onClick={() => handleNav('cart')}
              aria-label={cartCount > 0 ? `View Cart (${cartCount} items)` : 'View Cart'}
              aria-current={currentRoute === 'cart' ? 'page' : undefined}
              className={`relative p-space-xs transition-colors inline-flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-primary ${
                currentRoute === 'cart'
                  ? 'text-secondary bg-surface-container-high'
                  : 'text-primary hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-headline-sm">shopping_bag</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-tertiary-fixed-dim text-primary font-label-sm text-label-sm font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center leading-none shadow-sm tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="sm:hidden w-10 h-10 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="sm:hidden bg-surface-container-low border-t border-surface-variant px-margin py-4 flex flex-col gap-2"
        >
          {(
            [
              { label: 'HOME', route: 'home' },
              { label: 'MENU', route: 'menu' },
              { label: 'CONTACT', route: 'contact' },
            ] as { label: string; route: PageRoute }[]
          ).map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-4 py-3 rounded-lg font-button-text text-button-text uppercase transition-colors cursor-pointer ${
                currentRoute === item.route
                  ? 'bg-primary-container text-surface-container'
                  : 'text-primary hover:bg-surface-container'
              }`}
            >
              {item.label}
            </button>
          ))}

          {user ? (
            <>
              <button
                type="button"
                onClick={() => handleNav('profile')}
                className={`w-full text-left px-4 py-3 rounded-lg font-button-text text-button-text uppercase transition-colors cursor-pointer ${
                  currentRoute === 'profile'
                    ? 'bg-primary-container text-surface-container'
                    : 'text-primary hover:bg-surface-container'
                }`}
              >
                {firstName}
              </button>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="w-full text-left px-4 py-3 rounded-lg font-button-text text-button-text uppercase text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                LOG OUT
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className={`w-full text-left px-4 py-3 rounded-lg font-button-text text-button-text uppercase transition-colors cursor-pointer ${
                currentRoute === 'login'
                  ? 'bg-primary-container text-surface-container'
                  : 'text-primary hover:bg-surface-container'
              }`}
            >
              LOGIN
            </button>
          )}
        </nav>
      )}
    </header>
  );
};

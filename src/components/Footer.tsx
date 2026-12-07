import React from 'react';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-primary text-surface-container relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -right-16 -bottom-16 w-80 h-80 pointer-events-none opacity-20 text-secondary flex items-center justify-center"
      >
        <span className="material-symbols-outlined text-[320px] select-none leading-none">
          eco
        </span>
      </div>
      <div
        aria-hidden="true"
        className="absolute -left-12 top-10 w-48 h-48 pointer-events-none opacity-10 text-secondary flex items-center justify-center"
      >
        <span className="material-symbols-outlined text-[192px] select-none leading-none rotate-45">
          eco
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop py-space-xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-space-xl">
          <div className="md:col-span-4 flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-headline-sm">eco</span>
              </div>
              <span className="font-headline-sm text-headline-sm text-surface tracking-[0.25em] uppercase">
                Λ V E N
              </span>
            </div>
            <p className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-widest mt-1">
              Coffee &amp; Pastry · Since 2026
            </p>
            <p className="font-body-sm text-body-sm text-surface-container-high mt-space-sm max-w-sm leading-relaxed">
              Artisanal roastery and neighborhood viennoiserie, crafted with quiet botanical precision.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-label-md text-label-md text-tertiary-fixed-dim hover:text-surface transition-colors mt-space-xs text-left cursor-pointer w-fit"
            >
              www.avencafe.com
            </button>
          </div>

          <div className="md:col-span-3 flex flex-col gap-space-xs">
            <h4 className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-tertiary-fixed-dim mb-space-xs">
              Pickup Location
            </h4>
            <p className="font-body-sm text-body-sm text-surface-container leading-relaxed">
              Parit Raja / Batu Pahat, Johor
              <br />
              Malaysia
            </p>
            <h4 className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-tertiary-fixed-dim mt-space-md mb-space-xs">
              Hours
            </h4>
            <p className="font-body-sm text-body-sm text-surface-container leading-relaxed">
              Mon – Sun: 8:00 AM – 10:00 PM
              <br />
              <span className="font-label-sm text-label-sm text-tertiary-fixed-dim font-bold tracking-wider uppercase">
                Pickup Only
              </span>
            </p>
          </div>

          <div className="md:col-span-2 flex flex-col gap-space-xs">
            <h4 className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-tertiary-fixed-dim mb-space-xs">
              Explore
            </h4>
            <ul className="flex flex-col gap-space-xs">
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Menu
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Contact &amp; Pickup
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('cart')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Pickup Cart
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col gap-space-xs">
            <h4 className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-tertiary-fixed-dim mb-space-xs">
              Member &amp; Info
            </h4>
            <ul className="flex flex-col gap-space-xs">
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Roastery Club Profile
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="font-body-sm text-body-sm text-surface-container hover:text-tertiary-fixed-dim transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-space-xl pt-space-lg flex flex-col md:flex-row items-center justify-between text-on-primary-container font-label-sm text-label-sm gap-space-sm">
          <p>© 2026 AVEN Coffee &amp; Pastry. All rights reserved.</p>
          <p className="text-tertiary-fixed-dim">
            Crafted for quick pickup &amp; slow neighborhood mornings.
          </p>
        </div>
      </div>
    </footer>
  );
};

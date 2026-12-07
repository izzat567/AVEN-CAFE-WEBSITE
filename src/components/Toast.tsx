import React from 'react';
import { PageRoute } from '../types';

interface ToastProps {
  message: string;
  onViewCart: () => void;
  onDismiss: () => void;
  onNavigate?: (route: PageRoute) => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  onViewCart,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 right-4 sm:right-6 z-50 max-w-sm bg-primary text-surface-container rounded-xl px-4 py-3 shadow-xl flex items-center gap-3 border border-tertiary-fixed-dim/25"
    >
      <span className="material-symbols-outlined text-tertiary-fixed text-[20px] shrink-0">
        check_circle
      </span>
      <span className="font-body-sm text-body-sm text-surface-container flex-1">
        {message}
      </span>
      <button
        type="button"
        onClick={onViewCart}
        className="font-button-text text-button-text text-tertiary-fixed hover:text-surface uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
      >
        VIEW CART →
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-on-primary-container hover:text-surface transition-colors cursor-pointer shrink-0"
      >
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  );
};

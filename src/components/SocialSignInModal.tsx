import React, { useEffect, useState } from 'react';
import { validateEmail, validateName } from '../lib/validation';
import { SocialProvider } from '../types';

interface SocialSignInModalProps {
  provider: SocialProvider | null;
  note?: string | null;
  onSubmit: (details: { name: string; email: string }) => void;
  onCancel: () => void;
}

export const SocialSignInModal: React.FC<SocialSignInModalProps> = ({
  provider,
  note,
  onSubmit,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean }>({});
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    if (provider) {
      setName('');
      setEmail('');
      setTouched({});
      setErrors({});
    }
  }, [provider]);

  useEffect(() => {
    if (!provider) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [provider, onCancel]);

  if (!provider) return null;

  const providerName = provider === 'google' ? 'Google' : 'Apple';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(name, 'Full name') ?? undefined;
    const emailErr = validateEmail(email) ?? undefined;
    setTouched({ name: true, email: true });
    setErrors({ name: nameErr, email: emailErr });

    if (nameErr || emailErr) return;

    onSubmit({
      name: name.trim(),
      email: email.trim().toLowerCase(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-[420px] bg-surface-container-low text-on-surface rounded-xl p-6 sm:p-8 shadow-2xl">
        <div className="mb-5">
          <span className="font-eyebrow text-eyebrow uppercase text-secondary tracking-[0.18em] block mb-1">
            Continue with {providerName}
          </span>
          <h2 id="social-modal-title" className="font-headline-md text-headline-md text-primary font-bold">
            Demo sign-in (simulated)
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 leading-relaxed">
            This project simulates Google/Apple sign-in. Enter any name and email.
          </p>
          {note && (
            <p className="font-body-sm text-body-sm text-secondary mt-2 bg-surface-container px-3 py-2 rounded-lg">
              {note}
            </p>
          )}
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit} noValidate>
          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="sim-social-name">
              Full name <span className="text-error">*</span>
            </label>
            <input
              id="sim-social-name"
              type="text"
              autoFocus
              autoComplete="name"
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (touched.name) {
                  setErrors((prev) => ({
                    ...prev,
                    name: validateName(next, 'Full name') ?? undefined,
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, name: true }));
                setErrors((prev) => ({
                  ...prev,
                  name: validateName(name, 'Full name') ?? undefined,
                }));
              }}
              placeholder="Your full name"
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={touched.name && errors.name ? 'sim-social-name-error' : undefined}
              className={`w-full h-11 px-4 rounded-[10px] bg-surface-container text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest shadow-sm transition-colors ${
                touched.name && errors.name ? 'ring-2 ring-error' : ''
              }`}
            />
            {touched.name && errors.name && (
              <p id="sim-social-name-error" className="font-body-sm text-body-sm text-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="sim-social-email">
              Email <span className="text-error">*</span>
            </label>
            <input
              id="sim-social-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                const next = e.target.value;
                setEmail(next);
                if (touched.email) {
                  setErrors((prev) => ({
                    ...prev,
                    email: validateEmail(next) ?? undefined,
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                setErrors((prev) => ({
                  ...prev,
                  email: validateEmail(email) ?? undefined,
                }));
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={touched.email && errors.email ? 'sim-social-email-error' : undefined}
              className={`w-full h-11 px-4 rounded-[10px] bg-surface-container text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest shadow-sm transition-colors ${
                touched.email && errors.email ? 'ring-2 ring-error' : ''
              }`}
            />
            {touched.email && errors.email && (
              <p id="sim-social-email-error" className="font-body-sm text-body-sm text-error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row-reverse gap-2.5 pt-2">
            <button
              type="submit"
              className="flex-1 h-11 rounded-full bg-primary-container hover:bg-primary text-on-primary font-button-text text-button-text uppercase flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <span>CONTINUE</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="sm:w-28 h-11 rounded-full bg-surface-container-lowest border border-outline-variant/60 hover:bg-surface-container text-primary font-button-text text-button-text uppercase flex items-center justify-center transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

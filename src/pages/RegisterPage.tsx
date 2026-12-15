import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { ResilientImage } from '../components/ResilientImage';
import { SocialAuthButtons } from '../components/SocialAuthButtons';
import { DESIGN_IMAGES } from '../data/catalog';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from '../lib/validation';
import { PageRoute, SocialProvider } from '../types';

interface RegisterPageProps {
  onNavigate: (route: PageRoute, options?: { returnTo?: PageRoute }) => void;
  onRegister: (details: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<string | null>;
  onSocialSignIn: (provider: SocialProvider) => Promise<string | null>;
  returnTo?: PageRoute | null;
  socialNote?: string | null;
}

type FieldKey = 'name' | 'email' | 'phone' | 'password' | 'confirmPassword' | 'agreed';

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigate,
  onRegister,
  onSocialSignIn,
  returnTo,
  socialNote,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateSingle = (
    field: FieldKey,
    overrides?: {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      confirmPassword?: string;
      agreed?: boolean;
    }
  ): string | undefined => {
    const valName = overrides?.name ?? name;
    const valEmail = overrides?.email ?? email;
    const valPhone = overrides?.phone ?? phone;
    const valPass = overrides?.password ?? password;
    const valConfirm = overrides?.confirmPassword ?? confirmPassword;
    const valAgreed = overrides?.agreed ?? agreed;

    switch (field) {
      case 'name':
        return validateName(valName, 'Full name') ?? undefined;
      case 'email':
        return validateEmail(valEmail) ?? undefined;
      case 'phone':
        return validatePhone(valPhone) ?? undefined;
      case 'password':
        return validatePassword(valPass) ?? undefined;
      case 'confirmPassword':
        return validateConfirmPassword(valPass, valConfirm) ?? undefined;
      case 'agreed':
        return valAgreed ? undefined : 'Please agree to the Terms of Service and Privacy Policy.';
    }
  };

  const handleBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({ ...prev, [field]: validateSingle(field) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: Partial<Record<FieldKey, string>> = {
      name: validateSingle('name'),
      email: validateSingle('email'),
      phone: validateSingle('phone'),
      password: validateSingle('password'),
      confirmPassword: validateSingle('confirmPassword'),
      agreed: validateSingle('agreed'),
    };

    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
      agreed: true,
    });
    setFieldErrors(nextErrors);

    const hasError = Object.values(nextErrors).some(Boolean);
    if (hasError) {
      setFormError('Please review the errors highlighted below before creating your account.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const regError = await onRegister({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
      if (regError) {
        setFormError(regError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocial = async (provider: SocialProvider) => {
    if (submitting) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const socialError = await onSocialSignIn(provider);
      if (socialError) {
        setFormError(socialError);
      }
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to complete sign-in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex flex-col w-full items-center justify-center">
        <div className="w-full max-w-[480px] bg-surface rounded-xl p-space-lg lg:p-space-xl shadow-xl flex flex-col items-center relative text-on-surface">
          <div className="flex items-center justify-center px-space-md py-space-xs bg-surface-container rounded-full mb-space-md">
            <ResilientImage
              src={DESIGN_IMAGES.logoAuthRegister}
              alt="AVEN Coffee & Pastry Mark"
              className="h-8 w-auto object-contain"
              fallbackIcon="eco"
            />
          </div>

          <div className="text-center w-full mb-space-lg">
            <h1 className="font-headline-md text-headline-md text-tertiary mb-space-xs">
              Create your account
            </h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mx-auto">
              Join AVEN for swift counter pickup, fresh roast drops, and curated member orders.
            </p>
          </div>

          <form className="w-full flex flex-col gap-space-md" onSubmit={handleSubmit} noValidate>
            {returnTo && (
              <div
                role="status"
                className="p-3 rounded-lg bg-secondary-container text-on-secondary-container text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                  info
                </span>
                <span>Log in or create an account to place your order.</span>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-col gap-space-xs text-left">
              <label
                className="font-label-md text-label-md text-tertiary flex items-center justify-between"
                htmlFor="reg-name"
              >
                <span>
                  Full name <span className="text-secondary">*</span>
                </span>
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => {
                  const next = e.target.value;
                  setName(next);
                  if (touched.name) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      name: validateSingle('name', { name: next }),
                    }));
                  }
                }}
                onBlur={() => handleBlur('name')}
                placeholder="Your full name"
                aria-invalid={Boolean(touched.name && fieldErrors.name)}
                aria-describedby={touched.name && fieldErrors.name ? 'reg-name-error' : undefined}
                className={`w-full h-12 px-space-md bg-surface-container rounded-lg font-body-md text-body-md text-tertiary placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest transition-colors ${
                  touched.name && fieldErrors.name ? 'ring-2 ring-error' : ''
                }`}
              />
              {touched.name && fieldErrors.name && (
                <p id="reg-name-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-space-xs text-left">
              <label
                className="font-label-md text-label-md text-tertiary flex items-center justify-between"
                htmlFor="reg-email"
              >
                <span>
                  Email address <span className="text-secondary">*</span>
                </span>
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  const next = e.target.value;
                  setEmail(next);
                  if (touched.email) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      email: validateSingle('email', { email: next }),
                    }));
                  }
                }}
                onBlur={() => handleBlur('email')}
                placeholder="you@example.com"
                aria-invalid={Boolean(touched.email && fieldErrors.email)}
                aria-describedby={touched.email && fieldErrors.email ? 'reg-email-error' : undefined}
                className={`w-full h-12 px-space-md bg-surface-container rounded-lg font-body-md text-body-md text-tertiary placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest transition-colors ${
                  touched.email && fieldErrors.email ? 'ring-2 ring-error' : ''
                }`}
              />
              {touched.email && fieldErrors.email && (
                <p id="reg-email-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-space-xs text-left">
              <label
                className="font-label-md text-label-md text-tertiary flex items-center justify-between"
                htmlFor="reg-phone"
              >
                <span>
                  Phone number <span className="text-secondary">*</span>
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant/70 uppercase">
                  MY (+60)
                </span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => {
                  const next = e.target.value;
                  setPhone(next);
                  if (touched.phone) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      phone: validateSingle('phone', { phone: next }),
                    }));
                  }
                }}
                onBlur={() => handleBlur('phone')}
                placeholder="012-345 6789"
                aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                aria-describedby={touched.phone && fieldErrors.phone ? 'reg-phone-error' : undefined}
                className={`w-full h-12 px-space-md bg-surface-container rounded-lg font-body-md text-body-md text-tertiary placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest transition-colors ${
                  touched.phone && fieldErrors.phone ? 'ring-2 ring-error' : ''
                }`}
              />
              {touched.phone && fieldErrors.phone ? (
                <p id="reg-phone-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.phone}
                </p>
              ) : (
                <span className="font-label-sm text-label-sm text-on-surface-variant/70">
                  Used for counter pickup SMS status updates
                </span>
              )}
            </div>

            <div className="flex flex-col gap-space-xs text-left">
              <label
                className="font-label-md text-label-md text-tertiary flex items-center justify-between"
                htmlFor="reg-password"
              >
                <span>
                  Password <span className="text-secondary">*</span>
                </span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPassword(next);
                    if (touched.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: validateSingle('password', { password: next }),
                        confirmPassword: touched.confirmPassword
                          ? validateSingle('confirmPassword', { password: next })
                          : prev.confirmPassword,
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('password')}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(touched.password && fieldErrors.password)}
                  aria-describedby={
                    touched.password && fieldErrors.password ? 'reg-password-error' : undefined
                  }
                  className={`w-full h-12 pl-space-md pr-12 bg-surface-container rounded-lg font-body-md text-body-md text-tertiary placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest transition-colors ${
                    touched.password && fieldErrors.password ? 'ring-2 ring-error' : ''
                  }`}
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-space-md flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors focus:outline-none cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {touched.password && fieldErrors.password ? (
                <p id="reg-password-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.password}
                </p>
              ) : (
                <span className="font-label-sm text-label-sm text-on-surface-variant/70">
                  At least 8 characters with letters and numbers
                </span>
              )}
            </div>

            <div className="flex flex-col gap-space-xs text-left">
              <label
                className="font-label-md text-label-md text-tertiary flex items-center justify-between"
                htmlFor="reg-confirm-password"
              >
                <span>
                  Confirm password <span className="text-secondary">*</span>
                </span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    const next = e.target.value;
                    setConfirmPassword(next);
                    if (touched.confirmPassword) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        confirmPassword: validateSingle('confirmPassword', {
                          confirmPassword: next,
                        }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('confirmPassword')}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(touched.confirmPassword && fieldErrors.confirmPassword)}
                  aria-describedby={
                    touched.confirmPassword && fieldErrors.confirmPassword
                      ? 'reg-confirm-error'
                      : undefined
                  }
                  className={`w-full h-12 pl-space-md pr-12 bg-surface-container rounded-lg font-body-md text-body-md text-tertiary placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest transition-colors ${
                    touched.confirmPassword && fieldErrors.confirmPassword ? 'ring-2 ring-error' : ''
                  }`}
                />
                <button
                  type="button"
                  aria-label="Toggle confirm password visibility"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-space-md flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors focus:outline-none cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showConfirm ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {touched.confirmPassword && fieldErrors.confirmPassword && (
                <p id="reg-confirm-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1 pt-space-xs">
              <div className="flex items-start gap-space-sm">
                <input
                  id="reg-terms"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAgreed(next);
                    setTouched((prev) => ({ ...prev, agreed: true }));
                    setFieldErrors((prev) => ({
                      ...prev,
                      agreed: validateSingle('agreed', { agreed: next }),
                    }));
                  }}
                  aria-invalid={Boolean(touched.agreed && fieldErrors.agreed)}
                  aria-describedby={touched.agreed && fieldErrors.agreed ? 'reg-terms-error' : undefined}
                  className="mt-1 h-4 w-4 rounded accent-primary-container cursor-pointer"
                />
                <label
                  htmlFor="reg-terms"
                  className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer leading-tight select-none"
                >
                  By creating an account, you agree to AVEN&apos;s{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="underline text-tertiary hover:text-secondary transition-colors font-label-md cursor-pointer"
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="underline text-tertiary hover:text-secondary transition-colors font-label-md cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </label>
              </div>
              {touched.agreed && fieldErrors.agreed && (
                <p id="reg-terms-error" className="font-body-sm text-body-sm text-error">
                  {fieldErrors.agreed}
                </p>
              )}
            </div>

            <div className="pt-space-sm">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 bg-primary-container text-surface font-button-text text-button-text uppercase tracking-wider rounded-full hover:bg-primary transition-all duration-200 flex items-center justify-center gap-space-xs shadow-md group cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-1">
                  arrow_forward
                </span>
              </button>
            </div>

            <SocialAuthButtons onSelect={handleSocial} disabled={submitting} note={socialNote} />

            <div className="pt-space-xs text-center">
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Already have an account?
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('login', returnTo ? { returnTo } : undefined)
                  }
                  className="font-label-md text-label-md text-primary underline underline-offset-4 hover:text-secondary transition-colors font-semibold ml-1.5 cursor-pointer"
                >
                  Log in
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </AuthShell>
  );
};

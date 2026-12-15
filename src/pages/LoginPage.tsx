import React, { useEffect, useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { ResilientImage } from '../components/ResilientImage';
import { SocialAuthButtons } from '../components/SocialAuthButtons';
import { DESIGN_IMAGES } from '../data/catalog';
import { clearLoginFlash, getLoginFlash } from '../lib/storage';
import { validateEmail } from '../lib/validation';
import { PageRoute, SocialProvider } from '../types';

interface LoginPageProps {
  onNavigate: (route: PageRoute, options?: { returnTo?: PageRoute }) => void;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onSocialSignIn: (provider: SocialProvider) => Promise<string | null>;
  returnTo?: PageRoute | null;
  socialNote?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  onLogin,
  onSocialSignIn,
  returnTo,
  socialNote,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const msg = getLoginFlash();
    if (msg) {
      setFlashMsg(msg);
      clearLoginFlash();
    }
  }, []);

  const validateField = (field: 'email' | 'password', value: string): string | undefined => {
    if (field === 'email') {
      return validateEmail(value) ?? undefined;
    }
    if (!value) {
      return 'Password is required.';
    }
    return undefined;
  };

  const handleBlur = (field: 'email' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = field === 'email' ? email : password;
    const err = validateField(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const emailErr = validateField('email', email);
    const passErr = validateField('password', password);
    setTouched({ email: true, password: true });
    setFieldErrors({ email: emailErr, password: passErr });

    if (emailErr || passErr) {
      setFormError('Please fix the highlighted errors below.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const authError = await onLogin(email.trim().toLowerCase(), password);
      if (authError) {
        setFormError(authError);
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
      <div className="w-full max-w-[420px] mx-auto bg-surface-container-low text-on-surface rounded-xl p-8 sm:p-10 shadow-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-12 w-auto mb-6 flex items-center justify-center">
            <ResilientImage
              src={DESIGN_IMAGES.logoAuthLogin}
              alt="AVEN Coffee & Pastry"
              className="h-12 w-auto object-contain"
              fallbackIcon="eco"
            />
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Welcome back</h1>
        </div>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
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

          {flashMsg && (
            <div
              role="status"
              className="p-3 rounded-lg bg-secondary-container text-on-secondary-container text-body-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                check_circle
              </span>
              <span>{flashMsg}</span>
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

          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="login-email">
              Email <span className="text-primary-container">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                const next = e.target.value;
                setEmail(next);
                if (touched.email) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateField('email', next),
                  }));
                }
              }}
              onBlur={() => handleBlur('email')}
              placeholder="you@example.com"
              required
              aria-invalid={Boolean(touched.email && fieldErrors.email)}
              aria-describedby={touched.email && fieldErrors.email ? 'login-email-error' : undefined}
              className={`w-full h-12 px-4 rounded-[10px] bg-surface-container text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest shadow-sm transition-colors ${
                touched.email && fieldErrors.email ? 'ring-2 ring-error' : ''
              }`}
            />
            {touched.email && fieldErrors.email && (
              <p id="login-email-error" className="font-body-sm text-body-sm text-error">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="login-password">
              Password <span className="text-primary-container">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  const next = e.target.value;
                  setPassword(next);
                  if (touched.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: validateField('password', next),
                    }));
                  }
                }}
                onBlur={() => handleBlur('password')}
                placeholder="Enter your password"
                required
                aria-invalid={Boolean(touched.password && fieldErrors.password)}
                aria-describedby={
                  touched.password && fieldErrors.password ? 'login-password-error' : undefined
                }
                className={`w-full h-12 pl-4 pr-12 rounded-[10px] bg-surface-container text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest shadow-sm transition-colors ${
                  touched.password && fieldErrors.password ? 'ring-2 ring-error' : ''
                }`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 p-1.5 text-on-surface-variant hover:text-primary-container transition-colors focus:outline-none cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] leading-none">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {touched.password && fieldErrors.password && (
              <p id="login-password-error" className="font-body-sm text-body-sm text-error">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="flex justify-end -mt-1">
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 mt-2 rounded-full bg-primary-container hover:bg-primary text-on-primary font-button-text text-button-text uppercase flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'LOGGING IN...' : 'LOG IN'}</span>
            <span aria-hidden="true">→</span>
          </button>

          <SocialAuthButtons onSelect={handleSocial} disabled={submitting} note={socialNote} />
        </form>

        <p className="mt-7 text-center font-body-sm text-body-sm text-on-surface-variant">
          New to AVEN?
          <button
            type="button"
            onClick={() =>
              onNavigate('register', returnTo ? { returnTo } : undefined)
            }
            className="font-label-md text-label-md text-primary-container hover:text-primary underline underline-offset-4 transition-colors ml-1.5 cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>
    </AuthShell>
  );
};

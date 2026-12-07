import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES } from '../data/catalog';
import { generateSalt, hashPassword } from '../lib/auth';
import {
  clearForgotEmail,
  findUserByEmail,
  getForgotEmail,
  getUsers,
  saveUsers,
  setForgotEmail,
  setLoginFlash,
} from '../lib/storage';
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
} from '../lib/validation';
import { PageRoute } from '../types';

interface ForgotPasswordPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onNavigate,
}) => {
  const remembered = getForgotEmail();
  const rememberedUser = remembered ? findUserByEmail(remembered) : undefined;
  const rememberedValid = Boolean(
    rememberedUser && rememberedUser.passwordHash && rememberedUser.salt
  );

  const [step, setStep] = useState<1 | 2>(rememberedValid ? 2 : 1);
  const [email, setEmail] = useState(rememberedValid && remembered ? remembered : '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [emailTouched, setEmailTouched] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);

  const [passTouched, setPassTouched] = useState<{ newPass?: boolean; confirm?: boolean }>({});
  const [passErrors, setPassErrors] = useState<{ newPass?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const getStrengthScore = (val: string) => {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    return score;
  };

  const strength = getStrengthScore(newPassword);
  const strengthLabel =
    strength <= 1 ? 'Weak' : strength === 2 ? 'Fair' : strength === 3 ? 'Good' : 'Strong';

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email) ?? undefined;
    setEmailTouched(true);
    setEmailError(err);

    if (err) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const found = findUserByEmail(email);
    if (!found) {
      setFormError('No account found with that email.');
      return;
    }

    if (!found.passwordHash || !found.salt) {
      setFormError('This account uses Google or Apple sign-in. Please use that button.');
      return;
    }

    setFormError(null);
    setForgotEmail(found.email);
    setEmail(found.email);
    setStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const newErr = validatePassword(newPassword) ?? undefined;
    const confErr = validateConfirmPassword(newPassword, confirmPassword) ?? undefined;

    setPassTouched({ newPass: true, confirm: true });
    setPassErrors({ newPass: newErr, confirm: confErr });

    if (newErr || confErr) {
      setFormError('Please fix the password fields highlighted below.');
      return;
    }

    const targetEmail = getForgotEmail() || email.trim().toLowerCase();
    const user = findUserByEmail(targetEmail);
    if (!user) {
      clearForgotEmail();
      setStep(1);
      setFormError('No account found with that email.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);
      const users = getUsers().map((u) =>
        u.id === user.id ? { ...u, salt, passwordHash } : u
      );
      saveUsers(users);
      clearForgotEmail();
      setLoginFlash('Password updated. Please log in.');
      onNavigate('login');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToStep1 = () => {
    clearForgotEmail();
    setFormError(null);
    setNewPassword('');
    setConfirmPassword('');
    setPassTouched({});
    setPassErrors({});
    setStep(1);
  };

  return (
    <AuthShell>
      <div className="flex flex-col w-full items-center justify-center relative">
        <div className="w-full max-w-[500px] bg-surface-bright rounded-2xl shadow-2xl p-8 sm:p-10 text-on-surface relative z-20">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-14 overflow-hidden flex items-center justify-center mb-5">
              <ResilientImage
                src={DESIGN_IMAGES.logoAuthForgot}
                alt="AVEN Coffee & Pastry Mark"
                className="w-full h-full object-contain filter contrast-125"
                fallbackIcon="eco"
              />
            </div>

            <span className="font-eyebrow text-eyebrow uppercase text-secondary tracking-widest mb-1.5">
              Account Security
            </span>
            <h1 className="font-headline-md text-headline-md text-primary mb-2">
              Reset your password
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mb-6">
              Enter your email and we will let you set a new password.
            </p>

            {/* Step Indicator */}
            <div className="w-full grid grid-cols-2 gap-2 bg-surface-container-high p-1 rounded-full mb-8">
              <button
                type="button"
                onClick={handleBackToStep1}
                className={`py-2 rounded-full font-label-sm text-label-sm uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                  step === 1
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    step === 1
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-dim text-on-surface-variant'
                  }`}
                >
                  1
                </span>
                <span>Verify Email</span>
              </button>
              <div
                aria-current={step === 2 ? 'step' : undefined}
                className={`py-2 rounded-full font-label-sm text-label-sm uppercase transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  step === 2
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant opacity-70'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    step === 2
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-dim text-on-surface-variant'
                  }`}
                >
                  2
                </span>
                <span>New Password</span>
              </div>
            </div>
          </div>

          {step === 1 ? (
            <form className="flex flex-col space-y-5" onSubmit={handleStep1Submit} noValidate>
              <div className="flex items-center justify-between">
                <span className="font-eyebrow text-eyebrow text-secondary uppercase bg-surface-container px-2.5 py-1 rounded">
                  Step 1 of 2 · Verify Account
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-surface-tint">
                    mail
                  </span>
                  <span>Email check</span>
                </span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-col space-y-1.5 text-left">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="recovery-email">
                  Email address <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="recovery-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEmail(next);
                      if (emailTouched) {
                        setEmailError(validateEmail(next) ?? undefined);
                      }
                    }}
                    onBlur={() => {
                      setEmailTouched(true);
                      setEmailError(validateEmail(email) ?? undefined);
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(emailTouched && emailError)}
                    aria-describedby={emailTouched && emailError ? 'recovery-email-error' : undefined}
                    className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-surface-tint transition-all ${
                      emailTouched && emailError ? 'ring-2 ring-error' : ''
                    }`}
                  />
                </div>
                {emailTouched && emailError ? (
                  <p id="recovery-email-error" className="font-body-sm text-body-sm text-error">
                    {emailError}
                  </p>
                ) : (
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Enter the email address registered with your AVEN account.
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-12 rounded-full bg-primary hover:bg-primary-container text-on-primary font-button-text text-button-text flex items-center justify-center gap-2 transition-colors duration-200 shadow-md cursor-pointer"
                >
                  <span>CONTINUE</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-1.5 font-label-md text-label-md text-primary hover:text-surface-tint transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Back to log in</span>
                </button>
              </div>
            </form>
          ) : (
            <form className="flex flex-col space-y-5" onSubmit={handleStep2Submit} noValidate>
              <div className="flex items-center justify-between">
                <span className="font-eyebrow text-eyebrow text-secondary uppercase bg-surface-container px-2.5 py-1 rounded">
                  Step 2 of 2 · Set New Password
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-surface-tint">
                    verified_user
                  </span>
                  <span>{email}</span>
                </span>
              </div>

              <div className="bg-surface-container-low p-3.5 rounded-lg flex items-start gap-3">
                <span className="material-symbols-outlined text-surface-tint text-[20px] mt-0.5">
                  key
                </span>
                <div>
                  <p className="font-label-md text-label-md text-primary">
                    Create a strong new password
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Must be at least 8 characters with both letters &amp; numbers.
                  </p>
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-col space-y-1.5 text-left">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="new-password">
                  New password <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      const next = e.target.value;
                      setNewPassword(next);
                      if (passTouched.newPass) {
                        setPassErrors((prev) => ({
                          ...prev,
                          newPass: validatePassword(next) ?? undefined,
                          confirm: passTouched.confirm
                            ? validateConfirmPassword(next, confirmPassword) ?? undefined
                            : prev.confirm,
                        }));
                      }
                    }}
                    onBlur={() => {
                      setPassTouched((prev) => ({ ...prev, newPass: true }));
                      setPassErrors((prev) => ({
                        ...prev,
                        newPass: validatePassword(newPassword) ?? undefined,
                      }));
                    }}
                    placeholder="At least 8 characters"
                    aria-invalid={Boolean(passTouched.newPass && passErrors.newPass)}
                    aria-describedby={
                      passTouched.newPass && passErrors.newPass ? 'new-password-error' : undefined
                    }
                    className={`w-full h-12 pl-4 pr-11 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-surface-tint transition-all ${
                      passTouched.newPass && passErrors.newPass ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-3 text-outline hover:text-on-surface focus:outline-none p-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] block">
                      {showNew ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {passTouched.newPass && passErrors.newPass && (
                  <p id="new-password-error" className="font-body-sm text-body-sm text-error">
                    {passErrors.newPass}
                  </p>
                )}
              </div>

              <div className="flex flex-col space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Password strength
                  </span>
                  <span className="font-label-sm text-label-sm text-surface-tint font-bold">
                    {strengthLabel}
                  </span>
                </div>
                <div className="w-full grid grid-cols-4 gap-1.5 h-1.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={`h-full rounded-full transition-colors ${
                        bar <= strength ? 'bg-surface-tint' : 'bg-surface-variant'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col space-y-1.5 text-left">
                <label
                  className="font-label-md text-label-md text-on-surface"
                  htmlFor="confirm-password"
                >
                  Confirm new password <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      const next = e.target.value;
                      setConfirmPassword(next);
                      if (passTouched.confirm) {
                        setPassErrors((prev) => ({
                          ...prev,
                          confirm: validateConfirmPassword(newPassword, next) ?? undefined,
                        }));
                      }
                    }}
                    onBlur={() => {
                      setPassTouched((prev) => ({ ...prev, confirm: true }));
                      setPassErrors((prev) => ({
                        ...prev,
                        confirm: validateConfirmPassword(newPassword, confirmPassword) ?? undefined,
                      }));
                    }}
                    placeholder="Re-enter password"
                    aria-invalid={Boolean(passTouched.confirm && passErrors.confirm)}
                    aria-describedby={
                      passTouched.confirm && passErrors.confirm
                        ? 'confirm-password-error'
                        : undefined
                    }
                    className={`w-full h-12 pl-4 pr-11 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-surface-tint transition-all ${
                      passTouched.confirm && passErrors.confirm ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Toggle confirm password visibility"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-3 text-outline hover:text-on-surface focus:outline-none p-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] block">
                      {showConfirm ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {passTouched.confirm && passErrors.confirm && (
                  <p id="confirm-password-error" className="font-body-sm text-body-sm text-error">
                    {passErrors.confirm}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-primary hover:bg-primary-container text-on-primary font-button-text text-button-text flex items-center justify-center gap-2 transition-colors duration-200 shadow-md cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'UPDATING...' : 'UPDATE PASSWORD'}</span>
                  <span className="material-symbols-outlined text-[18px]">check</span>
                </button>
              </div>

              <div className="pt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleBackToStep1}
                  className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Edit email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearForgotEmail();
                    onNavigate('login');
                  }}
                  className="font-label-md text-label-md text-primary hover:text-surface-tint transition-colors cursor-pointer"
                >
                  Cancel &amp; return
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center items-center gap-6 text-on-primary-container font-label-sm text-label-sm">
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">lock</span>
            <span>Client-Side SHA-256 Protected</span>
          </span>
          <span className="w-1 h-1 rounded-full bg-on-primary-container/40" />
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-surface-container transition-colors cursor-pointer"
          >
            Need help?
          </button>
        </div>
      </div>
    </AuthShell>
  );
};

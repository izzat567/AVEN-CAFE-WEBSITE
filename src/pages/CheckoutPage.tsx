import React, { useEffect, useState } from 'react';
import {
  getDefaultPickupTimeHHMM,
  getOpeningHoursForDate,
  pickupHHMMToTodayDate,
  validateCardCvv,
  validateCardExpiry,
  validateCardNumber,
  validateName,
  validatePhone,
  validatePickupTime,
} from '../lib/validation';
import { CartItem, PageRoute, PaymentMethod, PublicUser } from '../types';

interface CheckoutPageProps {
  cart: CartItem[];
  user: PublicUser;
  onPlaceOrder: (details: {
    name: string;
    phone: string;
    pickupTimeISO: string;
    instructions: string;
    payment: PaymentMethod;
  }) => string | null;
  onNavigate: (route: PageRoute, options?: { returnTo?: PageRoute }) => void;
}

type CheckoutField =
  | 'name'
  | 'phone'
  | 'pickupTime'
  | 'cardNumber'
  | 'cardExpiry'
  | 'cardCvv';

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  user,
  onPlaceOrder,
  onNavigate,
}) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [pickupTime, setPickupTime] = useState(() => getDefaultPickupTimeHHMM());
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('counter');

  // Simulated card fields (validated in-memory only, never persisted)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [touched, setTouched] = useState<Partial<Record<CheckoutField, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CheckoutField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prefill empty contact fields from authenticated user profile
  useEffect(() => {
    setName((prev) => (prev.trim() ? prev : user.name));
    setPhone((prev) => (prev.trim() ? prev : user.phone ?? ''));
  }, [user]);

  const hoursInfo = getOpeningHoursForDate(new Date());
  const totalItems = cart.reduce((acc, c) => acc + c.quantity, 0);
  const totalAmount = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);

  const validateSingle = (
    field: CheckoutField,
    overrides?: Partial<Record<CheckoutField, string>> & { payment?: PaymentMethod }
  ): string | undefined => {
    const activePayment = overrides?.payment ?? paymentMethod;
    const valName = overrides?.name ?? name;
    const valPhone = overrides?.phone ?? phone;
    const valTime = overrides?.pickupTime ?? pickupTime;
    const valCardNo = overrides?.cardNumber ?? cardNumber;
    const valExpiry = overrides?.cardExpiry ?? cardExpiry;
    const valCvv = overrides?.cardCvv ?? cardCvv;

    switch (field) {
      case 'name':
        return validateName(valName, 'Full name') ?? undefined;
      case 'phone':
        return validatePhone(valPhone) ?? undefined;
      case 'pickupTime':
        return validatePickupTime(valTime) ?? undefined;
      case 'cardNumber':
        return activePayment === 'card' ? validateCardNumber(valCardNo) ?? undefined : undefined;
      case 'cardExpiry':
        return activePayment === 'card' ? validateCardExpiry(valExpiry) ?? undefined : undefined;
      case 'cardCvv':
        return activePayment === 'card' ? validateCardCvv(valCvv) ?? undefined : undefined;
    }
  };

  const handleBlur = (field: CheckoutField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({ ...prev, [field]: validateSingle(field) }));
  };

  const handlePaymentSelect = (nextMethod: PaymentMethod) => {
    setPaymentMethod(nextMethod);
    if (nextMethod !== 'card') {
      setFieldErrors((prev) => ({
        ...prev,
        cardNumber: undefined,
        cardExpiry: undefined,
        cardCvv: undefined,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (cart.length === 0) {
      setFormError('Your cart is empty. Please add an item from our menu first.');
      return;
    }

    const nextErrors: Partial<Record<CheckoutField, string>> = {
      name: validateSingle('name'),
      phone: validateSingle('phone'),
      pickupTime: validateSingle('pickupTime'),
      cardNumber: validateSingle('cardNumber'),
      cardExpiry: validateSingle('cardExpiry'),
      cardCvv: validateSingle('cardCvv'),
    };

    setTouched({
      name: true,
      phone: true,
      pickupTime: true,
      ...(paymentMethod === 'card'
        ? { cardNumber: true, cardExpiry: true, cardCvv: true }
        : {}),
    });
    setFieldErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      setFormError('Please fix the highlighted fields below before placing your order.');
      return;
    }

    const pickupDate = pickupHHMMToTodayDate(pickupTime);
    if (!pickupDate) {
      setFormError('Please select a valid pickup time.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      const orderError = onPlaceOrder({
        name: name.trim(),
        phone: phone.trim(),
        pickupTimeISO: pickupDate.toISOString(),
        instructions: instructions.trim(),
        payment: paymentMethod,
      });
      if (orderError) {
        setFormError(orderError);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full relative">
      {/* Ambient Botanical Leaf Accent Overlays */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -left-16 w-72 h-72 pointer-events-none opacity-5 text-primary overflow-hidden select-none"
      >
        <span className="material-symbols-outlined text-[280px] leading-none -rotate-12">eco</span>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-1/2 -right-20 w-80 h-80 pointer-events-none opacity-5 text-secondary overflow-hidden select-none"
      >
        <span className="material-symbols-outlined text-[320px] leading-none rotate-45">eco</span>
      </div>

      <section className="w-full max-w-[1180px] mx-auto px-margin md:px-gutter-desktop py-space-xl relative z-10">
        {/* Editorial Header Sequence */}
        <div className="flex flex-col items-start mb-space-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary mb-space-sm">
            <span className="material-symbols-outlined material-symbols-filled text-label-sm">
              storefront
            </span>
            <span className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] font-semibold">
              Order for Pickup · Batu Pahat Roastery
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-baseline gap-space-sm justify-between w-full">
            <h1 className="font-display-hero text-headline-lg md:text-display-hero text-primary tracking-tight">
              Secure <span className="italic font-normal font-headline-lg">Checkout</span>
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              Complete your contact details and select a counter pickup time.
            </p>
          </div>
          <div className="w-full h-px bg-surface-variant mt-space-lg" />
        </div>

        {/* 2-Column Responsive Checkout Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          {/* LEFT COLUMN: Forms & Payment Options */}
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            <form className="flex flex-col gap-space-lg" onSubmit={handleSubmit} noValidate>
              {formError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-error-container text-on-error-container font-body-sm flex items-center gap-2.5"
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
                  <span>{formError}</span>
                </div>
              )}

              {/* SECTION 1: Customer & Schedule Info */}
              <div className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-[0_4px_24px_-4px_rgba(42,27,18,0.06)] flex flex-col gap-space-md">
                <div className="flex items-center justify-between pb-space-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center font-label-md text-label-md text-primary font-bold">
                      1
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight">
                      Your Details
                    </h2>
                  </div>
                  <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-semibold">
                    Counter Release
                  </span>
                </div>

                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-semibold"
                    htmlFor="checkout-fullName"
                  >
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="checkout-fullName"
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
                    aria-describedby={
                      touched.name && fieldErrors.name ? 'checkout-name-error' : undefined
                    }
                    className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-colors ${
                      touched.name && fieldErrors.name ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  {touched.name && fieldErrors.name && (
                    <p id="checkout-name-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-semibold"
                    htmlFor="checkout-phone"
                  >
                    Phone Number (MY +60) <span className="text-error">*</span>
                  </label>
                  <input
                    id="checkout-phone"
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
                    aria-describedby={
                      touched.phone && fieldErrors.phone ? 'checkout-phone-error' : undefined
                    }
                    className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-colors ${
                      touched.phone && fieldErrors.phone ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  {touched.phone && fieldErrors.phone ? (
                    <p id="checkout-phone-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.phone}
                    </p>
                  ) : (
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      We will notify you when your brew is placed on the pickup ledge.
                    </span>
                  )}
                </div>

                {/* Preferred Pickup Time */}
                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-semibold"
                    htmlFor="checkout-pickupTime"
                  >
                    Preferred Pickup Time (Today) <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="checkout-pickupTime"
                      type="time"
                      required
                      value={pickupTime}
                      onChange={(e) => {
                        const next = e.target.value;
                        setPickupTime(next);
                        if (touched.pickupTime) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            pickupTime: validateSingle('pickupTime', { pickupTime: next }),
                          }));
                        }
                      }}
                      onBlur={() => handleBlur('pickupTime')}
                      aria-invalid={Boolean(touched.pickupTime && fieldErrors.pickupTime)}
                      aria-describedby={
                        touched.pickupTime && fieldErrors.pickupTime
                          ? 'checkout-pickup-error'
                          : 'checkout-pickup-hint'
                      }
                      className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-colors ${
                        touched.pickupTime && fieldErrors.pickupTime ? 'ring-2 ring-error' : ''
                      }`}
                    />
                  </div>
                  {touched.pickupTime && fieldErrors.pickupTime ? (
                    <p id="checkout-pickup-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.pickupTime}
                    </p>
                  ) : (
                    <div id="checkout-pickup-hint" className="flex items-center gap-1.5 text-secondary mt-0.5">
                      <span className="material-symbols-outlined text-label-sm">info</span>
                      <span className="font-label-sm text-label-sm text-secondary">
                        Today&apos;s hours: {hoursInfo.label}, at least 15 minutes from now.
                      </span>
                    </div>
                  )}
                </div>

                {/* Special Instructions */}
                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-semibold flex items-center justify-between"
                    htmlFor="checkout-instructions"
                  >
                    <span>Special Pickup Instructions</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                      Optional
                    </span>
                  </label>
                  <textarea
                    id="checkout-instructions"
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Extra hot flat white, oat milk, or curb-side note"
                    className="w-full p-4 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-colors resize-none"
                  />
                </div>
              </div>

              {/* SECTION 2: Payment Method Choices */}
              <div className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-[0_4px_24px_-4px_rgba(42,27,18,0.06)] flex flex-col gap-space-md">
                <div className="flex items-center justify-between pb-space-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center font-label-md text-label-md text-primary font-bold">
                      2
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight">
                      Payment Method
                    </h2>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-label-sm">verified_user</span>
                    <span>Encrypted</span>
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {[
                    {
                      id: 'counter' as PaymentMethod,
                      title: 'Pay at Counter',
                      desc: 'Pay when collecting your coffee & pastries at the Jalan Penggaram bar ledge.',
                      badge: 'Recommended',
                      badgeStyle: 'bg-primary text-tertiary-fixed',
                    },
                    {
                      id: 'card' as PaymentMethod,
                      title: 'Credit Card',
                      desc: 'Simulated card checkout. Card details are validated and never stored.',
                      cards: ['VISA', 'MC'],
                    },
                    {
                      id: 'qr' as PaymentMethod,
                      title: 'QR Pay',
                      desc: "Scan simulated QR with Touch 'n Go eWallet, GrabPay, or DuitNow.",
                      badge: 'National QR',
                      badgeStyle: 'text-secondary bg-secondary-container',
                    },
                  ].map((option) => {
                    const isSelected = paymentMethod === option.id;
                    return (
                      <div key={option.id} className="flex flex-col">
                        <label
                          className={`group relative flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-surface-container-high shadow-sm ring-1 ring-primary/20'
                              : 'bg-surface-container-low hover:bg-surface-container'
                          }`}
                        >
                          <div className="pt-0.5">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                isSelected ? 'bg-primary' : 'bg-surface-variant'
                              }`}
                            >
                              {isSelected && <div className="w-2 h-2 rounded-full bg-tertiary-fixed" />}
                            </div>
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={option.id}
                              checked={isSelected}
                              onChange={() => handlePaymentSelect(option.id)}
                              className="sr-only"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span
                                className={`font-label-md text-label-md tracking-tight ${
                                  isSelected ? 'text-primary font-bold' : 'text-on-surface font-semibold'
                                }`}
                              >
                                {option.title}
                              </span>
                              {option.badge && (
                                <span
                                  className={`px-2 py-0.5 rounded text-label-sm font-label-sm font-bold tracking-wide uppercase ${option.badgeStyle}`}
                                >
                                  {option.badge}
                                </span>
                              )}
                              {option.cards && (
                                <div className="flex items-center gap-1.5 text-on-surface-variant opacity-80">
                                  {option.cards.map((c) => (
                                    <span
                                      key={c}
                                      className="font-label-sm text-label-sm uppercase font-bold tracking-wider px-1.5 py-0.5 bg-surface-container rounded"
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                              {option.desc}
                            </p>
                          </div>
                        </label>

                        {/* Simulated Card Fields */}
                        {option.id === 'card' && isSelected && (
                          <div className="mt-2 p-4 rounded-xl bg-surface-container-low grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2 flex flex-col gap-1.5">
                              <label
                                htmlFor="checkout-card-number"
                                className="font-label-sm text-label-sm text-primary font-semibold"
                              >
                                Card Number <span className="text-error">*</span>
                              </label>
                              <input
                                id="checkout-card-number"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                value={cardNumber}
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setCardNumber(next);
                                  if (touched.cardNumber) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      cardNumber: validateSingle('cardNumber', { cardNumber: next }),
                                    }));
                                  }
                                }}
                                onBlur={() => handleBlur('cardNumber')}
                                placeholder="4242 4242 4242 4242"
                                aria-invalid={Boolean(touched.cardNumber && fieldErrors.cardNumber)}
                                aria-describedby={
                                  touched.cardNumber && fieldErrors.cardNumber
                                    ? 'checkout-card-number-error'
                                    : undefined
                                }
                                className={`w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container ${
                                  touched.cardNumber && fieldErrors.cardNumber ? 'ring-2 ring-error' : ''
                                }`}
                              />
                              {touched.cardNumber && fieldErrors.cardNumber && (
                                <p id="checkout-card-number-error" className="font-body-sm text-body-sm text-error">
                                  {fieldErrors.cardNumber}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor="checkout-card-expiry"
                                className="font-label-sm text-label-sm text-primary font-semibold"
                              >
                                Expiry (MM/YY) <span className="text-error">*</span>
                              </label>
                              <input
                                id="checkout-card-expiry"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                value={cardExpiry}
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setCardExpiry(next);
                                  if (touched.cardExpiry) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      cardExpiry: validateSingle('cardExpiry', { cardExpiry: next }),
                                    }));
                                  }
                                }}
                                onBlur={() => handleBlur('cardExpiry')}
                                placeholder="MM/YY"
                                aria-invalid={Boolean(touched.cardExpiry && fieldErrors.cardExpiry)}
                                aria-describedby={
                                  touched.cardExpiry && fieldErrors.cardExpiry
                                    ? 'checkout-card-expiry-error'
                                    : undefined
                                }
                                className={`w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container ${
                                  touched.cardExpiry && fieldErrors.cardExpiry ? 'ring-2 ring-error' : ''
                                }`}
                              />
                              {touched.cardExpiry && fieldErrors.cardExpiry && (
                                <p id="checkout-card-expiry-error" className="font-body-sm text-body-sm text-error">
                                  {fieldErrors.cardExpiry}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor="checkout-card-cvv"
                                className="font-label-sm text-label-sm text-primary font-semibold"
                              >
                                CVV <span className="text-error">*</span>
                              </label>
                              <input
                                id="checkout-card-cvv"
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setCardCvv(next);
                                  if (touched.cardCvv) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      cardCvv: validateSingle('cardCvv', { cardCvv: next }),
                                    }));
                                  }
                                }}
                                onBlur={() => handleBlur('cardCvv')}
                                placeholder="123"
                                aria-invalid={Boolean(touched.cardCvv && fieldErrors.cardCvv)}
                                aria-describedby={
                                  touched.cardCvv && fieldErrors.cardCvv
                                    ? 'checkout-card-cvv-error'
                                    : undefined
                                }
                                className={`w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container ${
                                  touched.cardCvv && fieldErrors.cardCvv ? 'ring-2 ring-error' : ''
                                }`}
                              />
                              {touched.cardCvv && fieldErrors.cardCvv && (
                                <p id="checkout-card-cvv-error" className="font-body-sm text-body-sm text-error">
                                  {fieldErrors.cardCvv}
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Simulated QR Pay Panel */}
                        {option.id === 'qr' && isSelected && (
                          <div className="mt-2 p-5 rounded-xl bg-surface-container-low flex flex-col items-center text-center gap-3">
                            <div className="p-3 bg-surface-container-lowest rounded-xl shadow-xs">
                              <svg
                                width="132"
                                height="132"
                                viewBox="0 0 21 21"
                                role="img"
                                aria-label="Simulated DuitNow QR code"
                                className="text-primary"
                              >
                                <rect width="21" height="21" fill="#ffffff" />
                                <path
                                  fill="currentColor"
                                  d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z M13,1 h7 v7 h-7 z M14,2 v5 h5 v-5 z M15,3 h3 v3 h-3 z M1,13 h7 v7 h-7 z M2,14 v5 h5 v-5 z M3,15 h3 v3 h-3 z M9,2 h1 v2 h-1 z M11,1 h1 v3 h-1 z M9,5 h2 v1 h-2 z M10,7 h2 v2 h-2 z M1,9 h3 v1 h-3 z M5,9 h3 v2 h-3 z M9,10 h3 v2 h-3 z M13,9 h2 v1 h-2 z M17,9 h3 v2 h-3 z M14,11 h2 v2 h-2 z M18,12 h2 v2 h-2 z M9,13 h1 v3 h-1 z M11,14 h3 v1 h-3 z M10,17 h2 v3 h-2 z M13,16 h2 v2 h-2 z M16,15 h4 v1 h-4 z M16,17 h2 v3 h-2 z M19,17 h1 v3 h-1 z"
                                />
                              </svg>
                            </div>
                            <p className="font-label-md text-label-md text-primary font-semibold">
                              Scan to pay (simulated)
                            </p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant">
                              Amount: RM{totalAmount.toFixed(2)} · Click Place Order once ready.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action CTA Stack */}
              <div className="flex flex-col gap-space-sm mt-space-xs">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 rounded-full bg-primary hover:bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-[0.12em] flex items-center justify-center gap-space-sm shadow-[0_8px_20px_-2px_rgba(1,45,29,0.3)] transition-all transform active:scale-[0.99] cursor-pointer disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Placing Order...' : 'Place Order'}</span>
                  <span className="material-symbols-outlined text-headline-sm">arrow_forward</span>
                </button>
                <p className="font-label-sm text-label-sm text-center text-on-surface-variant px-4 leading-relaxed">
                  Your pickup slot will be reserved immediately upon placing this request.
                </p>
                <div className="flex justify-center mt-space-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('cart')}
                    className="inline-flex items-center gap-1.5 font-label-md text-label-md text-secondary hover:text-primary transition-colors font-semibold py-1 px-3 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-md">arrow_back</span>
                    <span>Back to cart</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: Forest Green Sticky Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-primary rounded-xl p-6 md:p-8 text-surface-container shadow-[0_16px_36px_-6px_rgba(1,45,29,0.25)] relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -right-8 -bottom-8 w-44 h-44 pointer-events-none opacity-10 text-tertiary-fixed select-none"
              >
                <span className="material-symbols-outlined text-[180px] leading-none">eco</span>
              </div>

              <div className="flex items-center justify-between gap-2 mb-space-md relative z-10 flex-wrap">
                <h2 className="font-headline-md text-headline-md text-surface-container font-bold tracking-tight">
                  Order Summary
                </h2>
                <div className="bg-tertiary-fixed text-primary px-3 py-1 rounded-full font-label-sm text-label-sm font-bold tracking-widest uppercase shadow-sm">
                  Pickup Only · Counter 1
                </div>
              </div>

              <div className="flex flex-col gap-4 py-space-sm relative z-10">
                {cart.map(({ item, quantity }, idx) => (
                  <React.Fragment key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="font-label-md text-label-md text-tertiary-fixed-dim font-bold mt-0.5 tabular-nums">
                          {quantity}×
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-md text-label-md text-surface-container font-semibold truncate">
                            {item.name}
                          </span>
                          <span className="font-body-sm text-body-sm text-surface-variant/70 text-xs">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <span className="font-label-md text-label-md text-tertiary-fixed whitespace-nowrap font-medium tabular-nums">
                        RM{(item.price * quantity).toFixed(2)}
                      </span>
                    </div>
                    {idx < cart.length - 1 && (
                      <div className="w-full h-px bg-primary-container/70" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Fee Calculations */}
              <div className="flex flex-col gap-2.5 pt-space-md mt-space-sm relative z-10">
                <div className="flex justify-between items-center text-surface-container-high font-body-sm text-body-sm">
                  <span>
                    Items Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                  </span>
                  <span className="text-tertiary-fixed font-medium tabular-nums">
                    RM{totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-surface-container-high font-body-sm text-body-sm">
                  <span>Counter Pickup Fee</span>
                  <span className="text-tertiary-fixed-dim uppercase tracking-wider font-semibold text-xs">
                    Free
                  </span>
                </div>
                <div className="flex justify-between items-center text-surface-container-high font-body-sm text-body-sm">
                  <span>SST (6% incl.)</span>
                  <span className="text-tertiary-fixed-dim text-xs">Included</span>
                </div>
              </div>

              {/* Total Due */}
              <div className="mt-space-lg pt-space-md relative z-10 flex flex-col gap-space-sm">
                <div className="w-full h-px bg-tertiary-fixed-dim/40" />
                <div className="flex items-baseline justify-between pt-1">
                  <div className="flex flex-col">
                    <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim tracking-[0.2em] uppercase">
                      Total Due
                    </span>
                    <span className="font-label-sm text-label-sm text-surface-variant/70 mt-0.5">
                      {paymentMethod === 'counter' ? 'Payable at Counter' : 'Simulated Settlement'}
                    </span>
                  </div>
                  <span className="font-display-hero text-headline-lg text-tertiary-fixed font-bold tracking-tight tabular-nums">
                    RM{totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Roastery Pickup Ledge Detail Card */}
              <div className="mt-space-lg p-4 rounded-lg bg-primary-container/80 text-surface-container relative z-10 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-tertiary-fixed">
                  <span className="material-symbols-outlined text-headline-sm">pin_drop</span>
                  <span className="font-label-md text-label-md font-bold tracking-wide">
                    AVEN Roastery &amp; Bakehouse
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-surface-variant/80 pl-7 leading-relaxed">
                  Jalan Penggaram, 83000 Batu Pahat, Johor
                  <br />
                  <span className="text-tertiary-fixed-dim font-medium">
                    Estimated prep time: ~15 mins from confirmation
                  </span>
                </p>
              </div>
            </div>

            {/* Order Contact Ribbon */}
            <div className="mt-4 p-4 rounded-xl bg-surface-container-high flex items-center justify-between text-on-surface">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-secondary text-headline-sm">
                  support_agent
                </span>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-bold text-primary">
                    Need alterations?
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Call bar directly: +60 7-431 8299
                  </span>
                </div>
              </div>
              <a
                href="tel:+6074318299"
                aria-label="Call roastery"
                className="p-2 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined text-headline-sm">call</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

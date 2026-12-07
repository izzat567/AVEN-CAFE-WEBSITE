import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES } from '../data/catalog';
import { generateId } from '../lib/auth';
import { appendMessage } from '../lib/storage';
import { validateEmail, validateName } from '../lib/validation';
import { PageRoute } from '../types';

interface ContactPageProps {
  onNavigate: (route: PageRoute) => void;
}

type ContactField = 'name' | 'email' | 'message';

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [mapZoom, setMapZoom] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Coffee & Pastry Inquiry');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const validateField = (
    field: ContactField,
    overrides?: { name?: string; email?: string; message?: string }
  ): string | undefined => {
    const valName = overrides?.name ?? fullName;
    const valEmail = overrides?.email ?? email;
    const valMsg = overrides?.message ?? message;

    switch (field) {
      case 'name':
        return validateName(valName, 'Your name') ?? undefined;
      case 'email':
        return validateEmail(valEmail) ?? undefined;
      case 'message':
        return valMsg.trim() ? undefined : 'Message is required.';
    }
  };

  const handleBlur = (field: ContactField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<ContactField, string>> = {
      name: validateField('name'),
      email: validateField('email'),
      message: validateField('message'),
    };
    setTouched({ name: true, email: true, message: true });
    setFieldErrors(nextErrors);

    if (nextErrors.name || nextErrors.email || nextErrors.message) {
      setSubmitted(false);
      setFormError('Please fill in your name, a valid email address, and your message.');
      return;
    }

    appendMessage({
      id: generateId(),
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      subject: topic,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });

    setFormError(null);
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setTopic('General Coffee & Pastry Inquiry');
    setMessage('');
    setTouched({});
    setFieldErrors({});
  };

  return (
    <div className="flex flex-col w-full relative overflow-hidden bg-surface text-on-surface">
      {/* Subtle Ambient Botanical Motifs */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -left-20 w-80 h-80 pointer-events-none opacity-[0.07] text-primary flex items-center justify-center select-none rotate-45"
      >
        <span className="material-symbols-outlined text-[340px]">eco</span>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-[35%] -right-24 w-96 h-96 pointer-events-none opacity-[0.05] text-primary flex items-center justify-center select-none -rotate-12"
      >
        <span className="material-symbols-outlined text-[420px]">eco</span>
      </div>

      {/* Hero Header Section */}
      <section className="relative z-10 w-full pt-12 pb-10 px-margin md:px-margin-desktop">
        <div className="max-w-[1200px] mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-variant/70 text-secondary mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
            <span className="font-eyebrow text-eyebrow uppercase tracking-[0.24em] font-bold">
              Visit Us · Batu Pahat Roastery
            </span>
          </div>

          <h1 className="font-display-hero text-display-hero text-primary tracking-tight max-w-3xl leading-[1.12]">
            Warm hands.{' '}
            <span className="italic font-normal font-headline-lg text-primary/90">
              Fuller heart.
            </span>
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mt-4 leading-relaxed font-normal">
            Every visit to AVEN is a moment worth staying for. Pull up a chair, inhale roasted heirloom varietals, and let the coffee do the rest.
          </p>

          <div className="w-20 h-[1.5px] bg-tertiary-fixed-dim/70 mt-8 rounded-full" />
        </div>
      </section>

      {/* Editorial Atmospheric Micro-Banner */}
      <section className="relative z-10 w-full px-margin md:px-margin-desktop pb-12">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-space-md">
          {[
            {
              icon: 'coffee',
              title: 'Single-Origin Roasts',
              desc: 'Rotated weekly from smallholder estates',
            },
            {
              icon: 'bakery_dining',
              title: 'Artisanal Viennoiserie',
              desc: 'Slow-laminated with pure Normandy butter',
            },
            {
              icon: 'storefront',
              title: 'Tactile Atmosphere',
              desc: 'Sunlit timber counters & botanical calm',
            },
          ].map((snap) => (
            <div
              key={snap.title}
              className="bg-surface-container-low rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-headline-sm">{snap.icon}</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md uppercase tracking-wider text-primary font-bold">
                  {snap.title}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {snap.desc}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main 2-Column Content Grid */}
      <section className="relative z-10 w-full px-margin md:px-margin-desktop pb-24">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* LEFT COLUMN: Location & Map */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_24px_-2px_rgba(42,27,18,0.06)] relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -top-10 -right-10 w-36 h-36 pointer-events-none opacity-5 text-primary"
              >
                <span className="material-symbols-outlined text-[140px]">eco</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-surface-variant/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-surface-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-sm">eco</span>
                  </div>
                  <div>
                    <span className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-secondary font-bold block">
                      Flagship Venue
                    </span>
                    <h2 className="font-headline-md text-headline-md text-primary leading-tight">
                      Roastery &amp; Bakehouse
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2.5 py-1 rounded-md bg-surface-container text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider">
                    Dine-In
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-surface-container text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider">
                    Counter Pickup
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-secondary-container text-primary-container font-label-sm text-label-sm font-bold uppercase tracking-wider">
                    Whole Bean
                  </span>
                </div>
              </div>

              {/* Address & Directions */}
              <div className="py-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                <div className="flex items-start gap-3.5">
                  <span className="material-symbols-outlined text-primary mt-1 text-headline-sm shrink-0">
                    location_on
                  </span>
                  <div>
                    <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-semibold block mb-1">
                      Physical Address
                    </span>
                    <p className="font-body-md text-body-md text-on-surface font-medium leading-relaxed">
                      Jalan Penggaram, Parit Raja
                      <br />
                      83000 Batu Pahat, Johor, Malaysia
                    </p>
                  </div>
                </div>
                <a
                  href="https://maps.google.com/?q=Parit+Raja+Batu+Pahat+Johor+Malaysia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container hover:bg-surface-variant text-primary font-button-text text-button-text uppercase tracking-wider transition-colors duration-200 shadow-sm shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">directions</span>
                  <span>Get Directions</span>
                </a>
              </div>

              {/* Quick Contact Touchpoints Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-surface-container-low mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[18px]">call</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Phone
                    </span>
                    <a
                      href="tel:+6074318299"
                      className="font-label-md text-label-md text-primary font-bold truncate hover:underline"
                    >
                      +60 7-431 8299
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[18px]">chat</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      WhatsApp
                    </span>
                    <a
                      href="https://wa.me/60128849210"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label-md text-label-md text-primary font-bold truncate hover:underline"
                    >
                      +60 12-884 9210
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[18px]">mail</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Inquiries
                    </span>
                    <a
                      href="mailto:hello@avencafe.com"
                      className="font-label-md text-label-md text-primary font-bold truncate hover:underline"
                    >
                      hello@avencafe.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Structured Operating Hours Table */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-headline-sm">
                      schedule
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-primary">
                      Hours of Hospitality
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/70 text-primary-container font-label-sm text-label-sm font-bold">
                    <span className="w-2 h-2 rounded-full bg-primary-container" />
                    <span>Baking Fresh Daily</span>
                  </span>
                </div>

                <div className="bg-surface rounded-xl overflow-hidden shadow-xs">
                  <div className="divide-y divide-surface-variant/60">
                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-surface-container-lowest hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="font-label-md text-label-md font-bold text-primary w-36">
                          Monday – Saturday
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Full Roastery &amp; Espresso Bar
                        </span>
                      </div>
                      <div className="sm:text-right">
                        <span className="font-label-md text-label-md text-primary font-bold tabular-nums">
                          8:00 AM – 10:00 PM
                        </span>
                        <span className="block font-label-sm text-label-sm text-secondary font-medium">
                          Bakehouse ovens hot until 9:00 PM
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-surface-container-lowest hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="font-label-md text-label-md font-bold text-primary w-36">
                          Sunday
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Neighborhood Morning Sessions
                        </span>
                      </div>
                      <div className="sm:text-right">
                        <span className="font-label-md text-label-md text-primary font-bold tabular-nums">
                          9:00 AM – 6:00 PM
                        </span>
                        <span className="block font-label-sm text-label-sm text-secondary font-medium">
                          Pastries baked fresh at 8:45 AM
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-[18px] text-tertiary-fixed-dim">
                    verified
                  </span>
                  <span>
                    Counter pickup &amp; whole bean retail available throughout all listed operating hours.
                  </span>
                </div>
              </div>
            </div>

            {/* Embedded Map Presentation Card */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_24px_-2px_rgba(42,27,18,0.06)] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-headline-sm">
                    explore
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-primary">
                    Map &amp; Neighborhood Route
                  </h3>
                </div>
                <span className="font-eyebrow text-eyebrow uppercase tracking-widest text-secondary font-semibold">
                  Parit Raja, Johor
                </span>
              </div>

              <div className="relative w-full h-80 rounded-xl overflow-hidden shadow-inner group bg-surface-container">
                <div
                  className="w-full h-full transition-transform duration-300"
                  style={{ transform: `scale(${mapZoom})` }}
                >
                  <ResilientImage
                    src={DESIGN_IMAGES.vintageMap}
                    alt="Aerial map view centered around Jalan Penggaram in Parit Raja Batu Pahat Johor"
                    className="w-full h-full object-cover"
                    fallbackIcon="map"
                    fallbackLabel="Jalan Penggaram · Parit Raja"
                  />
                </div>

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                  <div className="px-4 py-2 rounded-full bg-primary-container text-surface shadow-xl flex items-center gap-2 text-label-sm font-bold tracking-wider uppercase whitespace-nowrap">
                    <span className="material-symbols-outlined text-[16px] text-tertiary-fixed-dim">
                      local_cafe
                    </span>
                    <span>AVEN Roastery</span>
                  </div>
                  <div className="w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-primary-container" />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-auto">
                  <a
                    href="https://maps.google.com/?q=Parit+Raja+Batu+Pahat+Johor+Malaysia"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-surface-container-lowest/95 backdrop-blur text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider shadow-md hover:bg-surface-container transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    <span>View Larger Map</span>
                  </a>
                  <div className="flex items-center gap-1 rounded-lg bg-surface-container-lowest/95 backdrop-blur shadow-md p-1">
                    <button
                      type="button"
                      aria-label="Zoom in map"
                      onClick={() => setMapZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                      className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container rounded transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">add</span>
                    </button>
                    <div className="w-[1px] h-4 bg-surface-variant" />
                    <button
                      type="button"
                      aria-label="Zoom out map"
                      onClick={() => setMapZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                      className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container rounded transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">remove</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low">
                  <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">
                    local_parking
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                    Ample street parking directly on Jalan Penggaram with easy curb pickup bays.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low">
                  <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">
                    near_me
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                    Located 4 minutes from UTHM main gate with shaded pedestrian walkway.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Send Us a Message Form & Storefront Photo */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="bg-surface-container-lowest rounded-xl p-8 lg:p-9 shadow-[0_4px_24px_-2px_rgba(42,27,18,0.06)] relative">
              <div className="mb-6">
                <span className="font-eyebrow text-eyebrow uppercase tracking-[0.24em] text-secondary font-bold block mb-1">
                  Get in Touch
                </span>
                <h2 className="font-headline-md text-headline-md text-primary leading-tight">
                  Send us a{' '}
                  <span className="italic font-normal font-headline-lg text-primary/90">
                    message
                  </span>
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-3 leading-relaxed">
                  Whether inquiring about event bookings, wholesale beans, or custom pastry boxes, our roastery team responds within 24 hours.
                </p>
              </div>

              <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-bold"
                    htmlFor="contact-fullName"
                  >
                    Your Name <span className="text-tertiary-fixed-dim">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      const next = e.target.value;
                      setFullName(next);
                      if (touched.name) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          name: validateField('name', { name: next }),
                        }));
                      }
                    }}
                    onBlur={() => handleBlur('name')}
                    placeholder="Your full name"
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    aria-describedby={
                      touched.name && fieldErrors.name ? 'contact-name-error' : undefined
                    }
                    className={`w-full h-12 px-4 rounded-[10px] bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all ${
                      touched.name && fieldErrors.name ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  {touched.name && fieldErrors.name && (
                    <p id="contact-name-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-bold"
                    htmlFor="contact-emailAddr"
                  >
                    Email Address <span className="text-tertiary-fixed-dim">*</span>
                  </label>
                  <input
                    id="contact-emailAddr"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEmail(next);
                      if (touched.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: validateField('email', { email: next }),
                        }));
                      }
                    }}
                    onBlur={() => handleBlur('email')}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(touched.email && fieldErrors.email)}
                    aria-describedby={
                      touched.email && fieldErrors.email ? 'contact-email-error' : undefined
                    }
                    className={`w-full h-12 px-4 rounded-[10px] bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all ${
                      touched.email && fieldErrors.email ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  {touched.email && fieldErrors.email && (
                    <p id="contact-email-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-bold"
                    htmlFor="contact-subjectSelect"
                  >
                    Inquiry Topic
                  </label>
                  <div className="relative">
                    <select
                      id="contact-subjectSelect"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full h-12 px-4 pr-10 rounded-[10px] bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all cursor-pointer"
                    >
                      <option value="General Coffee & Pastry Inquiry">
                        General Coffee &amp; Pastry Inquiry
                      </option>
                      <option value="Wholesale Roasted Beans">
                        Wholesale Roasted Beans (Cafes &amp; Offices)
                      </option>
                      <option value="Pastry Box Pre-Orders">
                        Pastry Box Pre-Orders &amp; Gatherings
                      </option>
                      <option value="Brewing Workshop & Cupping Sessions">
                        Brewing Workshop &amp; Cupping Sessions
                      </option>
                      <option value="Private Event & Venue Bookings">
                        Private Event &amp; Venue Bookings
                      </option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-primary flex items-center">
                      <span className="material-symbols-outlined text-[20px]">expand_more</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md text-primary font-bold"
                    htmlFor="contact-messageBody"
                  >
                    Message <span className="text-tertiary-fixed-dim">*</span>
                  </label>
                  <textarea
                    id="contact-messageBody"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => {
                      const next = e.target.value;
                      setMessage(next);
                      if (touched.message) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          message: validateField('message', { message: next }),
                        }));
                      }
                    }}
                    onBlur={() => handleBlur('message')}
                    placeholder="Tell us what's on your mind, order quantities, or dates..."
                    aria-invalid={Boolean(touched.message && fieldErrors.message)}
                    aria-describedby={
                      touched.message && fieldErrors.message ? 'contact-message-error' : undefined
                    }
                    className={`w-full min-h-[140px] p-4 rounded-[10px] bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all resize-y ${
                      touched.message && fieldErrors.message ? 'ring-2 ring-error' : ''
                    }`}
                  />
                  {touched.message && fieldErrors.message && (
                    <p id="contact-message-error" className="font-body-sm text-body-sm text-error">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-col gap-3">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-7 py-3 rounded-full bg-primary-container hover:bg-primary text-surface-container font-button-text text-button-text uppercase tracking-[0.08em] shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span>Send Message</span>
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </button>

                  {submitted && (
                    <div
                      role="status"
                      className="p-3.5 rounded-lg bg-secondary-container text-primary-container font-body-sm text-body-sm flex items-center gap-2.5"
                    >
                      <span className="material-symbols-outlined text-primary text-[20px]">
                        check_circle
                      </span>
                      <span>Thank you, we&apos;ve received your message.</span>
                    </div>
                  )}

                  <p className="font-label-sm text-label-sm text-on-surface-variant/80 text-center leading-relaxed">
                    We respect your quiet moments. Inquiries are reviewed and answered directly by our roastery management team.
                  </p>
                </div>
              </form>
            </div>

            {/* Storefront & Roastery Atmosphere Showcase Card */}
            <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_4px_24px_-2px_rgba(42,27,18,0.06)] flex flex-col">
              <div className="relative w-full h-56">
                <ResilientImage
                  src={DESIGN_IMAGES.roasteryAtmosphere}
                  alt="Contemporary coffee roastery storefront in Batu Pahat Johor with dark forest green facade"
                  className="w-full h-full object-cover"
                  fallbackLabel="Parit Raja Roastery House"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-surface">
                  <span className="font-eyebrow text-eyebrow uppercase tracking-widest text-tertiary-fixed-dim block mb-0.5">
                    Atmosphere
                  </span>
                  <p className="font-headline-sm text-headline-sm font-semibold">
                    Parit Raja Roastery House
                  </p>
                </div>
              </div>
              <div className="p-6 bg-surface-container-low flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary text-headline-sm">
                    wifi
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-bold text-primary">
                      Guest High-Speed Wi-Fi
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Quiet workspace pods available
                    </span>
                  </div>
                </div>
                <div className="w-px h-8 bg-surface-variant" />
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary text-headline-sm">
                    power
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-bold text-primary">
                      Charging Plugs
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      At every booth seat
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Secondary Story Strip */}
      <section className="relative z-10 w-full bg-surface-container py-16 px-margin md:px-margin-desktop">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-start gap-5 max-w-xl">
            <div className="w-14 h-14 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-[32px]">local_cafe</span>
            </div>
            <div className="flex flex-col">
              <span className="font-eyebrow text-eyebrow uppercase tracking-[0.2em] text-secondary font-bold">
                Artisanal Ethos
              </span>
              <h3 className="font-headline-md text-headline-md text-primary mt-1">
                Need whole beans for your home brewing setup?
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                Our baristas are happy to grind beans calibrated for your V60, Aeropress, French Press, or home espresso machine during any visit.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="px-7 py-3 rounded-full bg-primary-container text-surface-container hover:bg-primary font-button-text text-button-text uppercase tracking-wider transition-colors shadow-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>View Retail Beans</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <a
              href="https://wa.me/60128849210"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-variant font-button-text text-button-text uppercase tracking-wider transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>WhatsApp Quick Inquiry</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

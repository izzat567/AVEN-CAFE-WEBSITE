import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES, MENU_ITEMS } from '../data/catalog';
import { CartItem, MenuItem, PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (item: MenuItem) => void;
  cart: CartItem[];
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onAddToCart,
  cart,
}) => {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const hotItems = MENU_ITEMS.filter((i) => i.category === 'hot');
  const coldItems = MENU_ITEMS.filter((i) => i.category === 'cold');

  const signatureBlend = MENU_ITEMS.find((i) => i.id === 'beans-signature-250g')!;
  const coldBrewReserve = MENU_ITEMS.find((i) => i.id === 'cold-brew-reserve')!;
  const painAuChocolat = MENU_ITEMS.find((i) => i.id === 'pastry-pain-au-chocolat')!;
  const houseLatte = MENU_ITEMS.find((i) => i.id === 'hot-latte')!;

  const totalCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const totalAmount = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);
  const cartSummaryNames =
    cart.length > 0
      ? cart.map((c) => `${c.quantity > 1 ? `${c.quantity}× ` : ''}${c.item.name}`).join(', ')
      : '';

  const handleQuickAdd = (item: MenuItem) => {
    onAddToCart(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.id ? null : prev));
    }, 1000);
  };

  return (
    <div className="flex flex-col w-full">
      {/* SECTION 1: HERO (Cream #F5EDE0) */}
      <section className="relative w-full bg-surface-container overflow-hidden py-14 md:py-24">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 w-96 h-96 pointer-events-none opacity-30 select-none text-tertiary-fixed-dim"
        >
          <svg className="w-full h-full transform rotate-12" fill="currentColor" viewBox="0 0 200 200">
            <path d="M20,180 C40,90 110,30 190,10 C180,90 120,170 20,180 Z" />
            <path d="M40,165 C85,115 130,70 185,15" fill="none" stroke="#fff8f0" strokeWidth="3" />
          </svg>
        </div>

        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Copy & Order CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high mb-6">
                <span className="w-2 h-2 rounded-full bg-primary-container" />
                <span className="font-eyebrow text-eyebrow text-on-surface-variant uppercase tracking-[0.2em]">
                  Batu Pahat, Johor · Specialty Roastery &amp; Bakery
                </span>
              </div>

              <h1 className="font-display-hero text-display-hero text-primary tracking-tight leading-[1.1] mb-6 [text-wrap:balance]">
                Order your{' '}
                <span className="italic font-normal font-headline-lg">favourite coffee</span> today
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">
                Handcrafted espresso, slow-steeped cold brews, and oven-fresh pastries baked every morning. Order ahead online and pick up fresh at our counter without the wait.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex items-center justify-center min-h-[44px] px-7 py-3 rounded-full bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-[0.08em] shadow-md hover:bg-secondary transition-all group whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Order Pickup Now</span>
                  <span className="material-symbols-outlined ml-2 text-[18px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex items-center justify-center min-h-[44px] px-7 py-3 rounded-full bg-surface-container-lowest text-primary font-button-text text-button-text uppercase tracking-[0.08em] shadow-sm hover:bg-surface-container-high transition-all group whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Menu</span>
                  <span className="material-symbols-outlined ml-2 text-[18px] transition-transform group-hover:translate-x-1">
                    east
                  </span>
                </button>
              </div>

              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-tertiary-fixed text-primary font-label-md text-label-md">
                <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
                <span className="font-semibold tracking-wide">
                  Order online · Ready in 15 mins · Counter pickup
                </span>
              </div>
            </div>

            {/* Right Column: Hero Visual Collage */}
            <div className="lg:col-span-5 relative">
              <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-xl bg-surface-container-lowest">
                <ResilientImage
                  src={DESIGN_IMAGES.heroStillLife}
                  alt="Editorial still life of AVEN ceramic coffee cup with latte art beside AVEN forest green coffee bean pouch"
                  className="w-full h-full object-cover"
                  fallbackLabel="Morning Batch · Colombia Huila"
                />
                <button
                  type="button"
                  onClick={() => handleQuickAdd(houseLatte)}
                  className="absolute bottom-5 left-5 right-5 p-4 rounded-xl bg-surface-container-lowest/95 backdrop-blur-sm shadow-md flex items-center justify-between text-left hover:bg-surface-container-lowest transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-surface-container shrink-0">
                      <span className="material-symbols-outlined text-xl">
                        {recentlyAddedId === houseLatte.id ? 'check' : 'local_cafe'}
                      </span>
                    </div>
                    <div>
                      <p className="font-headline-sm text-headline-sm text-primary leading-tight">
                        Morning Batch
                      </p>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Single Origin · Colombia Huila
                      </p>
                    </div>
                  </div>
                  <span className="font-headline-sm text-headline-sm text-secondary font-bold tabular-nums">
                    RM15.00
                  </span>
                </button>
              </div>

              <div
                aria-hidden="true"
                className="absolute -bottom-8 -left-8 w-32 h-32 pointer-events-none opacity-40 text-secondary-fixed-dim"
              >
                <svg fill="currentColor" viewBox="0 0 100 100">
                  <path d="M10,90 C25,45 65,15 95,5 C90,45 60,85 10,90 Z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SIGNATURE OFFERINGS (Forest Green #1B4332) */}
      <section className="relative w-full bg-primary-container text-surface-container py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -bottom-20 -left-20 w-80 h-80 pointer-events-none opacity-10 text-secondary-fixed"
        >
          <svg fill="currentColor" viewBox="0 0 200 200">
            <path d="M20,180 C40,90 110,30 190,10 C180,90 120,170 20,180 Z" />
          </svg>
        </div>

        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div>
              <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-[0.2em] block mb-3">
                Roasted &amp; Crafted Daily
              </span>
              <h2 className="font-display-hero text-headline-lg text-surface-container tracking-tight leading-tight max-w-xl">
                Discover the art <span className="italic font-normal">behind every single cup</span> we craft.
              </h2>
            </div>
            <p className="font-body-md text-body-md text-surface-container-high max-w-xs leading-relaxed">
              From micro-lot seasonal roasts to slow 18-hour cold extractions and traditional laminated Viennoiserie.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
            {[
              {
                item: signatureBlend,
                title: 'Signature Blend',
                meta: 'Medium Roast · House Profile',
                desc: 'Rich milk chocolate, warm golden caramel, and toasted macadamia nut finish. Balanced acidity.',
                price: `RM${signatureBlend.price.toFixed(2)}`,
                tag: '250g Whole Bean',
                image: DESIGN_IMAGES.signatureBeans,
                alt: 'Matte forest green AVEN specialty coffee bag with roasted coffee beans',
              },
              {
                item: coldBrewReserve,
                title: 'Cold Brew Reserve',
                meta: '18-Hour Immersion · Chilled',
                desc: 'Ultra-smooth velvety mouthfeel with delicate Meyer lemon blossom and dark cocoa essence.',
                price: `RM${coldBrewReserve.price.toFixed(2)}`,
                tag: '280ml Bottle',
                image: DESIGN_IMAGES.coldBrewBottle,
                alt: 'Clear glass bottle of AVEN Cold Brew filled with dark rich coffee',
              },
              {
                item: painAuChocolat,
                title: 'Pain au Chocolat',
                meta: 'French Butter · Valrhona 66%',
                desc: 'Hand-laminated 72-hour cultured French butter dough with twin batons of bittersweet molten dark chocolate.',
                price: `RM${painAuChocolat.price.toFixed(2)}`,
                tag: 'Daily 7:30 AM',
                image: DESIGN_IMAGES.painAuChocolat,
                alt: 'Golden flaky Pain au Chocolat fresh out of the oven',
              },
            ].map(({ item, title, meta, desc, price, tag, image, alt }) => {
              const isAdded = recentlyAddedId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-primary rounded-xl overflow-hidden shadow-lg flex flex-col group transition-transform hover:-translate-y-1 duration-300"
                >
                  <div className="h-64 overflow-hidden relative bg-surface-container-lowest">
                    <ResilientImage
                      src={image}
                      alt={alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={title}
                    />
                    <span className="absolute top-4 right-4 bg-tertiary-fixed text-primary font-label-sm text-label-sm uppercase tracking-wider px-3 py-1 rounded-full font-bold">
                      {tag}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between bg-primary">
                    <div>
                      <div className="flex justify-between items-baseline mb-2 gap-2">
                        <h3 className="font-headline-sm text-headline-sm text-surface-container">
                          {title}
                        </h3>
                        <span className="font-headline-sm text-headline-sm text-tertiary-fixed-dim font-bold tabular-nums shrink-0">
                          {price}
                        </span>
                      </div>
                      <p className="font-label-sm text-label-sm text-tertiary-fixed-dim uppercase tracking-widest mb-3">
                        {meta}
                      </p>
                      <p className="font-body-sm text-body-sm text-surface-container-high leading-relaxed mb-4">
                        {desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className={`w-full mt-2 inline-flex items-center justify-center min-h-[44px] py-2.5 rounded-full font-button-text text-button-text uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                        isAdded
                          ? 'bg-secondary-fixed text-primary'
                          : 'bg-surface-container text-primary hover:bg-tertiary-fixed'
                      }`}
                    >
                      {isAdded ? 'Added to Cart ✓' : 'Add To Cart →'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center justify-center min-h-[44px] px-8 py-3 rounded-full bg-surface-container text-primary font-button-text text-button-text uppercase tracking-[0.08em] shadow-md hover:bg-tertiary-fixed transition-all group cursor-pointer whitespace-nowrap"
            >
              <span>View Full Menu</span>
              <span className="material-symbols-outlined ml-2 text-[18px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: LIVE MENU BOARD PREVIEW (Light Cream #E9E2D5) */}
      <section className="relative w-full bg-surface-container-highest py-20">
        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.2em] block mb-2">
              Daily Board
            </span>
            <h2 className="font-display-hero text-headline-lg text-primary tracking-tight mb-3">
              Crafted for <span className="italic font-normal">your morning ritual</span>
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              A glimpse of our most loved daily brews. Click + to add straight to your pickup counter tray.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Panel 1: HOT DRINKS */}
            <div className="bg-primary rounded-2xl p-8 shadow-xl text-surface-container relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -top-10 -right-10 w-36 h-36 pointer-events-none opacity-15 text-secondary"
              >
                <svg fill="currentColor" viewBox="0 0 100 100">
                  <path d="M10,90 C25,45 65,15 95,5 C90,45 60,85 10,90 Z" />
                </svg>
              </div>
              <div className="flex items-center justify-between mb-8 pb-4">
                <div className="inline-flex px-4 py-1.5 rounded-md bg-tertiary-fixed text-primary font-button-text text-button-text uppercase tracking-widest font-bold">
                  HOT DRINKS
                </div>
                <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-wider">
                  Fresh Espresso Bar
                </span>
              </div>

              <div className="flex flex-col">
                {hotItems.map((item, idx) => {
                  const isAdded = recentlyAddedId === item.id;
                  return (
                    <React.Fragment key={item.id}>
                      <div className="flex items-center justify-between py-4 group">
                        <div className="flex flex-col pr-4">
                          <span className="font-headline-sm text-headline-sm text-surface tracking-wide group-hover:text-tertiary-fixed transition-colors">
                            {item.name}
                          </span>
                          <span className="font-body-sm text-body-sm text-surface-container-high">
                            {item.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-headline-sm text-headline-sm text-tertiary-fixed-dim font-bold tabular-nums">
                            RM{item.price.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add ${item.name}`}
                            onClick={() => handleQuickAdd(item)}
                            className={`w-10 h-10 rounded-full text-primary flex items-center justify-center transition-all active:scale-95 shadow-sm cursor-pointer ${
                              isAdded
                                ? 'bg-secondary-fixed'
                                : 'bg-tertiary-fixed hover:bg-surface-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {isAdded ? 'check' : 'add'}
                            </span>
                          </button>
                        </div>
                      </div>
                      {idx < hotItems.length - 1 && (
                        <div className="w-full h-px bg-tertiary-container opacity-40 my-1" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Panel 2: COLD DRINKS */}
            <div className="bg-primary rounded-2xl p-8 shadow-xl text-surface-container relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -bottom-10 -right-10 w-36 h-36 pointer-events-none opacity-15 text-secondary"
              >
                <svg fill="currentColor" viewBox="0 0 100 100">
                  <path d="M10,90 C25,45 65,15 95,5 C90,45 60,85 10,90 Z" />
                </svg>
              </div>
              <div className="flex items-center justify-between mb-8 pb-4">
                <div className="inline-flex px-4 py-1.5 rounded-md bg-tertiary-fixed text-primary font-button-text text-button-text uppercase tracking-widest font-bold">
                  COLD DRINKS
                </div>
                <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-wider">
                  Chilled &amp; Refreshing
                </span>
              </div>

              <div className="flex flex-col">
                {coldItems.map((item, idx) => {
                  const isAdded = recentlyAddedId === item.id;
                  return (
                    <React.Fragment key={item.id}>
                      <div className="flex items-center justify-between py-4 group">
                        <div className="flex flex-col pr-4">
                          <span className="font-headline-sm text-headline-sm text-surface tracking-wide group-hover:text-tertiary-fixed transition-colors">
                            {item.name}
                          </span>
                          <span className="font-body-sm text-body-sm text-surface-container-high">
                            {item.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-headline-sm text-headline-sm text-tertiary-fixed-dim font-bold tabular-nums">
                            RM{item.price.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add ${item.name}`}
                            onClick={() => handleQuickAdd(item)}
                            className={`w-10 h-10 rounded-full text-primary flex items-center justify-center transition-all active:scale-95 shadow-sm cursor-pointer ${
                              isAdded
                                ? 'bg-secondary-fixed'
                                : 'bg-tertiary-fixed hover:bg-surface-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {isAdded ? 'check' : 'add'}
                            </span>
                          </button>
                        </div>
                      </div>
                      {idx < coldItems.length - 1 && (
                        <div className="w-full h-px bg-tertiary-container opacity-40 my-1" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 p-5 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-on-surface">
              <span className="material-symbols-outlined text-secondary">info</span>
              <span className="font-body-sm text-body-sm">
                Pastries &amp; seasonal single-origin roasts rotate weekly. Check in-store or online tray.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="font-button-text text-button-text uppercase tracking-wider text-primary hover:text-secondary inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore full seasonal board →</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW PICKUP WORKS (Cream #F5EDE0) */}
      <section className="relative w-full bg-surface-container py-20">
        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.2em] block mb-2">
              Simple &amp; Seamless
            </span>
            <h2 className="font-display-hero text-headline-lg text-primary tracking-tight">
              Warm hands. <span className="italic font-normal">Fuller heart.</span>
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-3">
              Designed for seamless morning routines. Zero queue, zero compromised temperature.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: '01',
                title: 'Order Online',
                desc: 'Select your favorite single-origin roast, temperature, milk customization, and warm breakfast pastry through our swift digital pickup menu.',
                icon: 'devices',
                tag: 'Direct mobile order',
              },
              {
                num: '02',
                title: 'Freshly Prepared',
                desc: 'Our baristas pull your espresso shots and warm your pastries exactly 5 minutes before your scheduled pickup window for peak aroma and crema.',
                icon: 'timer',
                tag: 'Brewed 5 mins prior',
              },
              {
                num: '03',
                title: 'Grab & Go',
                desc: 'Step right into our tranquil Batu Pahat storefront, state your order code at the dedicated pickup ledge, and enjoy your artisanal cup.',
                icon: 'storefront',
                tag: 'Batu Pahat Counter',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-surface-container-lowest p-8 rounded-xl shadow-sm flex flex-col justify-between relative group hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary font-headline-sm text-headline-sm mb-6 tabular-nums">
                    {step.num}
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary mb-3">
                    {step.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="mt-6 pt-4 flex items-center text-secondary font-label-sm text-label-sm uppercase tracking-wider">
                  <span className="material-symbols-outlined text-sm mr-1.5">{step.icon}</span>
                  <span>{step.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: STORY & CAFÉ ATMOSPHERE (Forest Green #1B4332) */}
      <section className="relative w-full bg-primary-container text-surface-container py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-16 -left-16 w-64 h-64 pointer-events-none opacity-10 text-secondary-fixed"
        >
          <svg fill="currentColor" viewBox="0 0 200 200">
            <path d="M20,180 C40,90 110,30 190,10 C180,90 120,170 20,180 Z" />
          </svg>
        </div>

        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-start">
              <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-[0.2em] block mb-3">
                Our Sanctuary · Since 2026
              </span>
              <h2 className="font-display-hero text-headline-lg text-surface-container tracking-tight mb-6">
                Slow down. <span className="italic font-normal">Savor every single sip.</span>
              </h2>
              <p className="font-body-lg text-body-lg text-surface-container-high leading-relaxed mb-6">
                AVEN was created as an antidote to frantic mornings. Rooted in Batu Pahat, Johor, our café unites the gentle heritage of botanical patience with precision specialty roasting.
              </p>
              <p className="font-body-md text-body-md text-surface-container-high leading-relaxed mb-8">
                Whether you pick up an espresso to fuel your day or linger under our timber beams on a quiet afternoon, every bean has been responsibly sourced, dialed in with care, and paired with pastries laminated by hand before dawn.
              </p>

              <div className="p-6 rounded-xl bg-primary w-full shadow-inner mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-wider mb-1">
                      Location
                    </p>
                    <p className="font-body-sm text-body-sm text-surface-container">
                      Jalan Penggaram, Batu Pahat, Johor, Malaysia
                    </p>
                  </div>
                  <div>
                    <p className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-wider mb-1">
                      Hours
                    </p>
                    <p className="font-body-sm text-body-sm text-surface-container">
                      Open Daily: 8:00 AM – 10:00 PM
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center justify-center min-h-[44px] px-8 py-3 rounded-full bg-surface-container text-primary font-button-text text-button-text uppercase tracking-wider hover:bg-tertiary-fixed transition-colors cursor-pointer whitespace-nowrap"
                >
                  Find Our Counter →
                </button>
                <span className="font-label-sm text-label-sm text-tertiary-fixed-dim uppercase tracking-widest">
                  Walk-in Pickup Only
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="h-64 rounded-xl overflow-hidden shadow-lg bg-surface-container">
                  <ResilientImage
                    src={DESIGN_IMAGES.storefront}
                    alt="Modern artisanal dark green boutique storefront of AVEN café in Batu Pahat"
                    className="w-full h-full object-cover"
                    fallbackLabel="AVEN Storefront"
                  />
                </div>
                <div className="h-44 rounded-xl overflow-hidden shadow-lg bg-surface-container">
                  <ResilientImage
                    src={DESIGN_IMAGES.takeawayCup}
                    alt="Minimal cream paper takeaway cup with AVEN leaf logo on marble ledge"
                    className="w-full h-full object-cover"
                    fallbackLabel="Counter Takeaway"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="h-44 rounded-xl overflow-hidden shadow-lg bg-surface-container">
                  <ResilientImage
                    src={DESIGN_IMAGES.espressoMachine}
                    alt="Polished stainless steel espresso machine brewing rich crema shot"
                    className="w-full h-full object-cover"
                    fallbackLabel="Espresso Bar"
                  />
                </div>
                <div className="h-64 rounded-xl overflow-hidden shadow-lg bg-surface-container">
                  <ResilientImage
                    src={DESIGN_IMAGES.toteBag}
                    alt="Natural cotton tote bag printed with AVEN Coffee and Pastry botanical branding"
                    className="w-full h-full object-cover"
                    fallbackLabel="AVEN Roastery Tote"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Pickup Tray Indicator (only shown when cart has items) */}
      {totalCount > 0 && (
        <div className="sticky bottom-6 z-40 max-w-[1120px] mx-auto px-margin md:px-margin-desktop w-full pointer-events-none pb-6 -mt-8">
          <div className="pointer-events-auto bg-primary text-surface-container rounded-full p-2.5 pl-6 shadow-2xl flex items-center justify-between transition-transform duration-300 hover:scale-[1.01] gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <span className="w-7 h-7 rounded-full bg-tertiary-fixed text-primary font-bold text-label-sm flex items-center justify-center shrink-0 tabular-nums">
                {totalCount}
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 min-w-0">
                <span className="font-button-text text-button-text uppercase tracking-wider text-surface whitespace-nowrap">
                  Pickup Tray
                </span>
                <span className="hidden sm:inline-block text-tertiary-fixed-dim text-xs">·</span>
                <span className="font-body-sm text-body-sm text-surface-container-high truncate max-w-xs">
                  {cartSummaryNames}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="font-headline-sm text-headline-sm text-tertiary-fixed-dim font-bold tabular-nums">
                RM{totalAmount.toFixed(2)}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-surface-container text-primary font-button-text text-button-text uppercase tracking-wider hover:bg-tertiary-fixed transition-colors whitespace-nowrap cursor-pointer"
              >
                VIEW CART →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

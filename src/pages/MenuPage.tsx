import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES, MENU_ITEMS } from '../data/catalog';
import { CartItem, MenuItem, PageRoute } from '../types';

interface MenuPageProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (item: MenuItem) => void;
  cart: CartItem[];
}

type FilterTab = 'all' | 'hot' | 'cold' | 'pastry';

export const MenuPage: React.FC<MenuPageProps> = ({
  onNavigate,
  onAddToCart,
  cart,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  const hotDrinks = MENU_ITEMS.filter((i) => i.category === 'hot');
  const coldDrinks = MENU_ITEMS.filter((i) => i.category === 'cold');
  const pastries = MENU_ITEMS.filter((i) => i.category === 'pastry');
  const coldBrewReserve = MENU_ITEMS.find((i) => i.id === 'cold-brew-reserve')!;
  const retailBeans = MENU_ITEMS.find((i) => i.id === 'beans-signature-250g')!;

  const totalCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const totalAmount = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);

  const handleAdd = (item: MenuItem) => {
    onAddToCart(item);
    setAddedId(item.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === item.id ? null : prev));
    }, 900);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Page Header & Botanical Hero Intro */}
      <section className="relative w-full bg-surface-container py-space-xl overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-12 pointer-events-none opacity-10 text-secondary w-96 h-96 flex items-center justify-center select-none"
        >
          <span className="material-symbols-outlined text-[380px] leading-none">eco</span>
        </div>

        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-[0.14em] shadow-sm mb-space-sm">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span>Order online · Ready in 15 mins · Counter pickup only</span>
          </div>

          <p className="font-eyebrow text-eyebrow text-primary-container uppercase tracking-[0.2em] font-semibold mb-space-xs">
            OUR MENU
          </p>
          <h1 className="font-headline-lg text-headline-lg text-primary max-w-2xl leading-tight [text-wrap:balance]">
            Discover the <span className="italic font-normal">art</span> behind every single cup
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-lg mt-space-sm">
            Curated single-origin roasts, velvety artisan espresso, and slow-laminated viennoiserie, crafted fresh every morning in Batu Pahat.
          </p>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-space-sm mt-space-lg" role="tablist">
            {(
              [
                { key: 'all', label: 'ALL' },
                { key: 'hot', label: 'HOT DRINKS' },
                { key: 'cold', label: 'COLD DRINKS' },
                { key: 'pastry', label: 'PASTRIES' },
              ] as { key: FilterTab; label: string }[]
            ).map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`h-11 px-6 rounded-md font-button-text text-button-text uppercase tracking-wider transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-primary-container text-surface-container shadow-sm'
                      : 'bg-transparent text-primary-container hover:bg-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Menu Content Area */}
      <section className="w-full bg-surface py-space-xl pb-28">
        <div className="max-w-[1120px] mx-auto px-margin md:px-margin-desktop flex flex-col gap-space-xl">
          {/* SECTION 1: HOT DRINKS */}
          {(activeFilter === 'all' || activeFilter === 'hot') && (
            <div className="flex flex-col gap-space-md">
              <div className="relative w-full bg-primary-container text-surface-container rounded-xl p-space-lg md:p-space-xl shadow-md overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-10 -right-10 pointer-events-none opacity-10 text-tertiary-fixed-dim"
                >
                  <span className="material-symbols-outlined text-[240px] leading-none">coffee</span>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between pb-space-md gap-space-xs relative z-10">
                  <div className="flex items-center gap-space-sm">
                    <span className="px-3 py-1 rounded bg-tertiary-fixed-dim text-primary font-label-sm text-label-sm font-bold tracking-[0.14em] uppercase">
                      HOT DRINKS
                    </span>
                    <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim tracking-[0.18em] uppercase hidden sm:inline">
                      HANDCRAFTED &amp; BARISTA PULLED
                    </span>
                  </div>
                  <p className="font-label-sm text-label-sm text-surface-container-high">
                    Standard double shot 93°C extraction
                  </p>
                </div>

                <div className="flex flex-col relative z-10">
                  {hotDrinks.map((item, idx) => {
                    const isAdded = addedId === item.id;
                    return (
                      <React.Fragment key={item.id}>
                        <div className="py-space-md flex items-center justify-between gap-space-md hover:bg-primary/20 px-space-xs rounded-lg transition-colors">
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-space-xs">
                              <span className="font-headline-sm text-headline-sm text-surface-container">
                                {item.name}
                              </span>
                              {item.badge && (
                                <span className="px-2 py-0.5 rounded-full bg-secondary text-surface-container font-label-sm text-[10px] uppercase font-bold tracking-wider">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="font-body-sm text-body-sm text-surface-container-high mt-0.5">
                              {item.description}
                            </span>
                          </div>
                          <div className="flex items-center gap-space-md shrink-0">
                            <span className="font-label-md text-label-md font-bold text-tertiary-fixed-dim tracking-wide tabular-nums">
                              RM{item.price.toFixed(2)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add ${item.name} to order`}
                              onClick={() => handleAdd(item)}
                              className={`w-11 h-11 rounded-full text-primary flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer ${
                                isAdded
                                  ? 'bg-secondary-fixed scale-105'
                                  : 'bg-tertiary-fixed-dim hover:bg-tertiary-fixed'
                              }`}
                            >
                              <span className="material-symbols-outlined text-headline-sm">
                                {isAdded ? 'check' : 'add'}
                              </span>
                            </button>
                          </div>
                        </div>
                        {idx < hotDrinks.length - 1 && (
                          <div className="w-full h-[1px] bg-tertiary-fixed-dim/20 my-space-xs" />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: COLD DRINKS & EDITORIAL PHOTO PAIRING */}
          {(activeFilter === 'all' || activeFilter === 'cold') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch">
              <div className="lg:col-span-7 bg-primary-container text-surface-container rounded-xl p-space-lg md:p-space-xl shadow-md flex flex-col justify-between relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute -top-12 -left-12 pointer-events-none opacity-10 text-secondary"
                >
                  <span className="material-symbols-outlined text-[200px] leading-none">eco</span>
                </div>

                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-xs relative z-10">
                    <div className="flex items-center gap-space-sm">
                      <span className="px-3 py-1 rounded bg-tertiary-fixed-dim text-primary font-label-sm text-label-sm font-bold tracking-[0.14em] uppercase">
                        COLD DRINKS
                      </span>
                      <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim tracking-[0.18em] uppercase">
                        CHILLED &amp; REFRESHING
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-surface-container-high">
                      Over crystal ice
                    </span>
                  </div>

                  <div className="flex flex-col relative z-10">
                    {coldDrinks.map((item, idx) => {
                      const isAdded = addedId === item.id;
                      return (
                        <React.Fragment key={item.id}>
                          <div className="py-space-sm flex items-center justify-between gap-space-md hover:bg-primary/20 px-space-xs rounded-lg transition-colors">
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-space-xs">
                                <span className="font-headline-sm text-headline-sm text-surface-container">
                                  {item.name}
                                </span>
                                {item.badge === 'Tap Draft' && (
                                  <span className="px-2 py-0.5 rounded-full bg-tertiary text-tertiary-fixed-dim font-label-sm text-[10px] uppercase font-bold tracking-wider">
                                    Tap Draft
                                  </span>
                                )}
                              </div>
                              <span className="font-body-sm text-body-sm text-surface-container-high mt-0.5">
                                {item.description}
                              </span>
                            </div>
                            <div className="flex items-center gap-space-md shrink-0">
                              <span className="font-label-md text-label-md font-bold text-tertiary-fixed-dim tracking-wide tabular-nums">
                                RM{item.price.toFixed(2)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add ${item.name} to order`}
                                onClick={() => handleAdd(item)}
                                className={`w-11 h-11 rounded-full text-primary flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer ${
                                  isAdded
                                    ? 'bg-secondary-fixed scale-105'
                                    : 'bg-tertiary-fixed-dim hover:bg-tertiary-fixed'
                                }`}
                              >
                                <span className="material-symbols-outlined text-headline-sm">
                                  {isAdded ? 'check' : 'add'}
                                </span>
                              </button>
                            </div>
                          </div>
                          {idx < coldDrinks.length - 1 && (
                            <div className="w-full h-[1px] bg-tertiary-fixed-dim/20 my-space-xs" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Featured Cold Brew Visual Card */}
              <div className="lg:col-span-5 bg-surface-container rounded-xl p-space-md flex flex-col justify-between shadow-sm relative overflow-hidden group">
                <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden">
                  <ResilientImage
                    src={DESIGN_IMAGES.coldBrewGlass}
                    alt="Artisanal glass cup filled with slow-dripped iced cold brew coffee swirling with cream"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    fallbackLabel="Cold Brew Reserve"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded bg-surface text-primary font-label-sm text-label-sm uppercase tracking-wider font-semibold shadow-sm">
                      Reserve Steep
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-surface">
                    <p className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-[0.2em] mb-1">
                      SLOW CRAFT
                    </p>
                    <h3 className="font-headline-sm text-headline-sm text-surface-container leading-tight">
                      18-Hour Immersion Cold Brew Reserve
                    </h3>
                    <p className="font-body-sm text-body-sm text-surface-container-high mt-1 line-clamp-2">
                      Single-origin Ethiopian Yirgacheffe beans steeped cold in stone jars to reveal notes of bergamot, dark stone fruit, and cocoa.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-md px-space-xs">
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-body-md text-secondary">verified</span>
                    <span>Small-batch counter bottled</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(coldBrewReserve)}
                    className="font-button-text text-button-text text-primary hover:text-secondary uppercase tracking-widest flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {addedId === coldBrewReserve.id ? 'Added ✓' : 'Order Cold Brew →'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: PASTRIES & FRESH DAILY BAKERY */}
          {(activeFilter === 'all' || activeFilter === 'pastry') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch">
              <div className="lg:col-span-5 bg-surface-container rounded-xl p-space-md flex flex-col justify-between shadow-sm relative overflow-hidden group order-2 lg:order-1">
                <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden">
                  <ResilientImage
                    src={DESIGN_IMAGES.pastryDisplay}
                    alt="Golden crisp freshly baked butter croissants and pain au chocolat on raw linen cloth"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    fallbackIcon="bakery_dining"
                    fallbackLabel="L'Artisan Viennoiserie"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded bg-surface text-primary font-label-sm text-label-sm uppercase tracking-wider font-semibold shadow-sm">
                      Baked Daily at 6:30 AM
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-surface">
                    <p className="font-eyebrow text-eyebrow text-tertiary-fixed-dim uppercase tracking-[0.2em] mb-1">
                      L&apos;ARTISAN VIENNOISERIE
                    </p>
                    <h3 className="font-headline-sm text-headline-sm text-surface-container leading-tight">
                      72-Hour Fermented French Butter Crusts
                    </h3>
                    <p className="font-body-sm text-body-sm text-surface-container-high mt-1 line-clamp-2">
                      Hand-rolled with Normandy churned AOP butter, honeyed crusts, and delicate featherweight honeycomb chambers.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-md px-space-xs">
                  <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-body-md text-secondary">
                      local_fire_department
                    </span>
                    <span>Warm batch every 2 hours</span>
                  </div>
                  <span className="font-label-md text-label-md text-secondary uppercase font-semibold">
                    Batu Pahat Kitchen
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 bg-primary-container text-surface-container rounded-xl p-space-lg md:p-space-xl shadow-md flex flex-col justify-between relative overflow-hidden order-1 lg:order-2">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-10 -left-10 pointer-events-none opacity-10 text-secondary"
                >
                  <span className="material-symbols-outlined text-[220px] leading-none">
                    bakery_dining
                  </span>
                </div>

                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-xs relative z-10">
                    <div className="flex items-center gap-space-sm">
                      <span className="px-3 py-1 rounded bg-tertiary-fixed-dim text-primary font-label-sm text-label-sm font-bold tracking-[0.14em] uppercase">
                        PASTRIES
                      </span>
                      <span className="font-eyebrow text-eyebrow text-tertiary-fixed-dim tracking-[0.18em] uppercase">
                        DAILY BAKEHOUSE
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-surface-container-high">
                      Limited daily batches
                    </span>
                  </div>

                  <div className="flex flex-col relative z-10">
                    {pastries.map((item, idx) => {
                      const isAdded = addedId === item.id;
                      return (
                        <React.Fragment key={item.id}>
                          <div className="py-space-sm flex items-center justify-between gap-space-md hover:bg-primary/20 px-space-xs rounded-lg transition-colors">
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-space-xs">
                                <span className="font-headline-sm text-headline-sm text-surface-container">
                                  {item.name}
                                </span>
                                {item.badge === 'Chef Special' && (
                                  <span className="px-2 py-0.5 rounded-full bg-secondary text-surface-container font-label-sm text-[10px] uppercase font-bold tracking-wider">
                                    Chef Special
                                  </span>
                                )}
                              </div>
                              <span className="font-body-sm text-body-sm text-surface-container-high mt-0.5">
                                {item.description}
                              </span>
                            </div>
                            <div className="flex items-center gap-space-md shrink-0">
                              <span className="font-label-md text-label-md font-bold text-tertiary-fixed-dim tracking-wide tabular-nums">
                                RM{item.price.toFixed(2)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add ${item.name} to order`}
                                onClick={() => handleAdd(item)}
                                className={`w-11 h-11 rounded-full text-primary flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer ${
                                  isAdded
                                    ? 'bg-secondary-fixed scale-105'
                                    : 'bg-tertiary-fixed-dim hover:bg-tertiary-fixed'
                                }`}
                              >
                                <span className="material-symbols-outlined text-headline-sm">
                                  {isAdded ? 'check' : 'add'}
                                </span>
                              </button>
                            </div>
                          </div>
                          {idx < pastries.length - 1 && (
                            <div className="w-full h-[1px] bg-tertiary-fixed-dim/20 my-space-xs" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Specialty Bean Retail Card */}
          <div className="w-full bg-surface-container-high rounded-xl p-space-lg md:p-space-xl flex flex-col md:flex-row items-center justify-between gap-space-lg shadow-sm">
            <div className="flex items-center gap-space-md">
              <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center text-primary shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-[32px]">coffee_maker</span>
              </div>
              <div className="flex flex-col">
                <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.2em]">
                  RETAIL BEANS
                </span>
                <h4 className="font-headline-sm text-headline-sm text-primary mt-0.5">
                  Take AVEN Home · Whole Bean 250g
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mt-1">
                  Freshly roasted medium roast signature blend with notes of chocolate, caramel, and toasted hazelnut.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-md w-full md:w-auto justify-end">
              <div className="text-right">
                <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">
                  Per Bag
                </span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">
                  RM{retailBeans.price.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleAdd(retailBeans)}
                className={`h-11 px-6 rounded-full font-button-text text-button-text uppercase tracking-widest transition-colors shadow-sm shrink-0 cursor-pointer whitespace-nowrap ${
                  addedId === retailBeans.id
                    ? 'bg-secondary text-surface'
                    : 'bg-primary text-surface-container hover:bg-primary-container'
                }`}
              >
                {addedId === retailBeans.id ? 'ADDED ✓' : 'ADD BEANS →'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Sticky Cart Summary Bar (hidden when cart is empty) */}
      {totalCount > 0 && (
        <aside
          aria-label="Current Order Summary"
          className="fixed bottom-6 right-6 md:right-10 z-40 transition-all duration-300"
        >
          <div className="bg-primary text-surface-container rounded-full px-4 py-2.5 shadow-xl flex items-center gap-space-md">
            <div className="flex items-center gap-2.5 pl-1">
              <div className="w-9 h-9 rounded-full bg-tertiary-fixed-dim text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-headline-sm">shopping_bag</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 font-label-md text-label-md tabular-nums">
                  <span className="text-surface-container">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'}
                  </span>
                  <span className="text-tertiary-fixed-dim">·</span>
                  <span className="text-tertiary-fixed-dim font-bold">
                    RM{totalAmount.toFixed(2)}
                  </span>
                </div>
                <span className="font-label-sm text-[10px] text-surface-container-high leading-tight uppercase tracking-wider">
                  Ready in ~15 mins
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="h-10 px-5 rounded-full bg-tertiary-fixed-dim hover:bg-tertiary-fixed text-primary font-button-text text-button-text uppercase tracking-widest flex items-center gap-1 transition-all duration-200 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>VIEW CART →</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};

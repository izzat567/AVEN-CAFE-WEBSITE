import React from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES } from '../data/catalog';
import { CartItem, PageRoute } from '../types';

interface CartPageProps {
  cart: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  cart,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}) => {
  const totalItems = cart.reduce((acc, c) => acc + c.quantity, 0);
  const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);

  return (
    <div className="flex flex-col w-full relative overflow-hidden">
      {/* Ambient Botanical Watermarks */}
      <div
        aria-hidden="true"
        className="absolute -right-24 top-12 w-96 h-96 pointer-events-none opacity-[0.06] text-primary select-none flex items-center justify-center"
      >
        <span className="material-symbols-outlined text-[380px] leading-none">eco</span>
      </div>
      <div
        aria-hidden="true"
        className="absolute -left-32 bottom-20 w-80 h-80 pointer-events-none opacity-[0.04] text-primary select-none flex items-center justify-center rotate-45"
      >
        <span className="material-symbols-outlined text-[320px] leading-none">eco</span>
      </div>

      <div className="max-w-6xl w-full mx-auto px-margin md:px-margin-desktop py-space-xl relative z-10">
        {/* Header Section */}
        <div className="flex flex-col gap-space-xs mb-space-xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span className="font-eyebrow text-eyebrow uppercase text-on-surface-variant tracking-[0.2em]">
              ORDER FOR PICKUP · READY IN 15 MINS
            </span>
          </div>
          <h1 className="font-display-hero text-display-hero text-primary tracking-tight">
            Your <span className="italic font-normal">Cart</span>
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
            Review your selected items before proceeding to counter pickup at our Batu Pahat roastery.
          </p>
        </div>

        {/* Main Content 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
          {/* Left Column: Item Ledger */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg md:p-space-xl">
              {cart.length === 0 ? (
                <div className="py-12 flex flex-col items-center text-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-3xl">shopping_bag</span>
                  </div>
                  <h2 className="font-headline-md text-headline-md text-primary">
                    Your pickup bag is empty
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                    Explore our daily espresso pours, 18-hour cold brews, and freshly laminated pastries.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="mt-2 h-11 px-7 rounded-full bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-wider hover:bg-primary transition-colors cursor-pointer"
                  >
                    BROWSE THE MENU →
                  </button>
                </div>
              ) : (
                <>
                  {/* Column Headers */}
                  <div className="hidden sm:grid grid-cols-12 gap-space-md pb-space-sm bg-surface-container-low/50 px-space-sm py-2 rounded-lg mb-space-md text-on-surface-variant font-eyebrow text-eyebrow uppercase tracking-wider">
                    <div className="col-span-6">Item</div>
                    <div className="col-span-2 text-right">Price</div>
                    <div className="col-span-2 text-center">Quantity</div>
                    <div className="col-span-2 text-right">Subtotal</div>
                  </div>

                  {/* Item Rows */}
                  <div className="flex flex-col gap-space-lg">
                    {cart.map(({ item, quantity }) => {
                      const rowSubtotal = item.price * quantity;
                      return (
                        <div
                          key={item.id}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-space-md items-center py-space-xs bg-surface-container-lowest"
                        >
                          <div className="sm:col-span-6 flex items-center gap-space-md">
                            <div className="w-16 h-16 rounded-lg bg-surface-container overflow-hidden shrink-0">
                              <ResilientImage
                                src={item.image || DESIGN_IMAGES.flatWhiteThumb}
                                alt={item.imageAlt || item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <h2 className="font-headline-sm text-headline-sm text-on-surface leading-snug">
                                {item.name}
                              </h2>
                              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="sm:col-span-2 flex sm:justify-end items-center text-on-surface font-body-md text-body-md font-medium tabular-nums">
                            <span className="sm:hidden font-eyebrow text-eyebrow uppercase text-on-surface-variant mr-2">
                              Price:
                            </span>
                            RM{item.price.toFixed(2)}
                          </div>

                          <div className="sm:col-span-2 flex items-center justify-start sm:justify-center">
                            <div className="inline-flex items-center rounded-full bg-surface-container px-1 py-1 gap-2">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.name} quantity`}
                                disabled={quantity <= 1}
                                onClick={() => onUpdateQty(item.id, -1)}
                                className="w-7 h-7 rounded-full bg-surface-container-lowest text-primary flex items-center justify-center hover:bg-surface transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <span className="material-symbols-outlined text-body-sm">
                                  remove
                                </span>
                              </button>
                              <span className="font-label-md text-label-md text-primary font-bold w-5 text-center tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.name} quantity`}
                                disabled={quantity >= 20}
                                onClick={() => onUpdateQty(item.id, 1)}
                                className="w-7 h-7 rounded-full bg-surface-container-lowest text-primary flex items-center justify-center hover:bg-surface transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <span className="material-symbols-outlined text-body-sm">add</span>
                              </button>
                            </div>
                          </div>

                          <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-space-sm">
                            <span className="sm:hidden font-eyebrow text-eyebrow uppercase text-on-surface-variant">
                              Subtotal:
                            </span>
                            <span className="font-body-md text-body-md font-semibold text-on-surface tabular-nums whitespace-nowrap">
                              RM{rowSubtotal.toFixed(2)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => onRemoveItem(item.id)}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-error transition-colors cursor-pointer shrink-0"
                            >
                              <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Table Foot Navigation & Pickup Details */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md px-space-xs">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="font-button-text text-button-text text-primary-container hover:text-secondary uppercase transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md">arrow_back</span>
                <span>Continue ordering</span>
              </button>
              <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low px-space-md py-space-xs rounded-full">
                <span className="material-symbols-outlined text-body-md text-secondary">
                  storefront
                </span>
                <span>Pickup only at Jalan Penggaram counter · Ready in ~15 mins</span>
              </div>
            </div>

            {/* Counter Pickup Instruction Banner */}
            <div className="bg-surface-container-low rounded-xl p-space-lg flex items-start gap-space-md">
              <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-secondary shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-headline-sm">coffee</span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-label-md text-label-md uppercase tracking-wider text-primary font-bold">
                  Counter Pickup Note
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Please present your order number at the pickup ledge upon arrival. Fresh bakes and espresso are pulled immediately prior to your arrival window to guarantee peak temperature and flavor.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-primary text-surface-container rounded-xl p-space-xl relative overflow-hidden shadow-xl">
              <div
                aria-hidden="true"
                className="absolute -right-8 -top-8 w-44 h-44 pointer-events-none opacity-10 text-secondary-fixed select-none flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[170px] leading-none">eco</span>
              </div>

              <div className="relative z-10">
                <h2 className="font-headline-md text-headline-md text-surface-container mb-space-lg">
                  Order Summary
                </h2>

                <div className="flex flex-col gap-space-md font-body-md text-body-md">
                  <div className="flex items-center justify-between text-surface-container-high">
                    <span>
                      Items Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="font-medium text-surface tabular-nums">
                      RM{subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-surface-container-high">
                    <span>Counter Pickup Fee</span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-tertiary-fixed-dim bg-primary-container px-2 py-0.5 rounded">
                      FREE
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-surface-container-high">
                    <span>SST (6% incl.)</span>
                    <span className="text-surface-container-high">Included</span>
                  </div>
                </div>

                <div className="my-space-lg">
                  <div className="bg-tertiary-fixed text-primary font-label-sm text-label-sm uppercase tracking-widest font-bold px-space-md py-space-xs rounded-full inline-flex items-center gap-1.5 shadow-sm">
                    <span className="material-symbols-outlined text-[14px]">local_mall</span>
                    <span>Pickup only, no delivery</span>
                  </div>
                </div>

                <div className="w-full h-px bg-surface-tint/30 mb-space-lg" />

                <div className="flex items-end justify-between mb-space-xl">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase tracking-[0.2em] font-bold text-tertiary-fixed-dim">
                      TOTAL
                    </span>
                    <span className="font-body-sm text-body-sm text-on-primary-container">
                      Estimated pickup: 15 mins
                    </span>
                  </div>
                  <div className="font-headline-lg text-headline-lg font-bold text-tertiary-fixed leading-none tabular-nums">
                    RM{subtotal.toFixed(2)}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => onNavigate('checkout')}
                  className="w-full h-12 rounded-full bg-surface-container text-primary font-button-text text-button-text uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-md hover:bg-surface-bright transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <span className="material-symbols-outlined text-body-md">arrow_forward</span>
                </button>

                <div className="mt-space-md flex items-center justify-center gap-1.5 text-center text-on-primary-container font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  <span>Secure pickup verification · Pay online or at counter</span>
                </div>
              </div>
            </div>

            <div className="mt-space-md p-space-md bg-surface-container rounded-lg flex items-center gap-space-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-secondary">pin_drop</span>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary">
                  AVEN Roastery &amp; Bakehouse
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Batu Pahat, Johor · Counter Ledge 1
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

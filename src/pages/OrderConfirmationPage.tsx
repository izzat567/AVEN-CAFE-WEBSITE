import React from 'react';
import { PageRoute, PublicUser, StoredOrder } from '../types';

interface OrderConfirmationPageProps {
  order: StoredOrder;
  user: PublicUser;
  onNavigate: (route: PageRoute, options?: { returnTo?: PageRoute }) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  order,
  onNavigate,
}) => {
  const paymentDisplay =
    order.payment === 'counter'
      ? {
          title: 'Pay at Counter',
          badge: 'Cash / QR at Bar',
          note: 'Settle when collecting your coffee & pastries',
        }
      : order.payment === 'card'
        ? {
            title: 'Credit Card',
            badge: 'Simulated Paid',
            note: 'Card authorization verified',
          }
        : {
            title: 'QR Pay',
            badge: 'Simulated Paid',
            note: 'Instant QR payment verified',
          };

  const pickupFormatted = (() => {
    const dt = new Date(order.pickupTime);
    if (Number.isNaN(dt.getTime())) return order.pickupTime;
    return `Today, ${dt.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  })();

  const handleViewOrderHistory = () => {
    onNavigate('profile');
  };

  return (
    <div className="flex flex-col w-full">
      <section className="relative w-full bg-primary-container px-margin md:px-margin-desktop py-space-xl min-h-[calc(100vh-5rem)] flex items-center justify-center overflow-hidden">
        {/* Ambient Botanical Leaf Motifs */}
        <div
          aria-hidden="true"
          className="absolute -top-16 -left-16 w-80 h-80 text-secondary pointer-events-none opacity-25 select-none flex items-center justify-center"
        >
          <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
            <path d="M10,90 Q15,40 50,15 Q85,40 90,90 Q50,75 10,90 Z" />
            <path d="M50,15 Q52,50 50,85" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </div>
        <div
          aria-hidden="true"
          className="absolute -bottom-20 -right-20 w-96 h-96 text-secondary pointer-events-none opacity-20 select-none flex items-center justify-center rotate-45"
        >
          <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
            <path d="M10,90 Q15,40 50,15 Q85,40 90,90 Q50,75 10,90 Z" />
            <path d="M50,15 Q52,50 50,85" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Centered Tactile Cream Order Confirmation Card */}
        <div className="relative z-10 w-full max-w-[700px] bg-surface-container-low rounded-xl shadow-[0_12px_36px_-6px_rgba(1,45,29,0.18)] p-space-md sm:p-space-xl text-on-surface my-space-md">
          {/* Top Status Indicator */}
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-surface-container shadow-sm mb-space-sm">
              <span className="material-symbols-outlined text-headline-md leading-none text-surface">
                check
              </span>
            </div>
            <p className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.2em]">
              ORDER CONFIRMED · BATU PAHAT ROASTERY
            </p>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight mt-space-xs mb-space-xs">
              Thank you, your <span className="italic font-normal">order is placed</span>
            </h1>
            <div className="flex items-center gap-space-xs mt-space-xs">
              <span className="font-label-sm text-label-sm uppercase tracking-[0.15em] text-on-surface-variant">
                Order Number
              </span>
              <span className="font-headline-md text-headline-md text-primary font-bold tabular-nums">
                {order.orderNo}
              </span>
            </div>
          </div>

          {/* Estimated Pickup Panel */}
          <div className="mt-space-lg bg-surface-container rounded-lg p-space-md flex flex-col gap-space-sm shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="flex items-start justify-between gap-space-sm flex-wrap sm:flex-nowrap">
              <div className="flex items-start gap-space-sm">
                <div className="p-space-xs rounded-full bg-surface-container-highest text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-headline-sm">schedule</span>
                </div>
                <div>
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <span className="font-label-md text-label-md text-primary uppercase font-bold tracking-wider">
                      Pickup Time: {pickupFormatted}
                    </span>
                    <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      {order.status}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                    Counter ledge 1. Please present order code{' '}
                    <span className="font-bold text-primary">{order.orderNo}</span> to our barista team upon entry.
                  </p>
                </div>
              </div>
            </div>
            <div className="h-[1px] w-full bg-surface-container-highest my-space-xs" />
            <div className="flex items-center gap-space-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-headline-sm text-secondary shrink-0">
                storefront
              </span>
              <p className="font-body-sm text-body-sm text-on-surface leading-snug">
                <span className="font-semibold text-primary">AVEN Roastery &amp; Bakehouse</span> — Jalan Penggaram, 83000 Batu Pahat, Johor
              </p>
            </div>
          </div>

          {/* Order Ledger */}
          <div className="mt-space-lg">
            <div className="flex items-center justify-between pb-space-xs">
              <h2 className="font-eyebrow text-eyebrow uppercase tracking-[0.18em] text-on-surface-variant">
                Order Ledger
              </h2>
              <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase tabular-nums">
                {order.items.length} Distinct {order.items.length === 1 ? 'Item' : 'Items'}
              </span>
            </div>
            <div className="h-[1px] w-full bg-surface-container-highest mb-space-sm" />

            {order.items.map((line, idx) => (
              <React.Fragment key={line.id}>
                <div className="py-space-sm flex items-start justify-between gap-space-md">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-md text-label-md text-primary font-bold tabular-nums">
                      {line.qty}×
                    </span>
                    <span className="font-body-md text-body-md font-semibold text-on-surface">
                      {line.name}
                    </span>
                  </div>
                  <span className="font-body-md text-body-md font-semibold text-primary shrink-0 tabular-nums">
                    RM{(line.price * line.qty).toFixed(2)}
                  </span>
                </div>
                {idx < order.items.length - 1 && (
                  <div className="h-[1px] w-full bg-surface-container my-space-xs" />
                )}
              </React.Fragment>
            ))}

            <div className="h-[1px] w-full bg-surface-container-highest my-space-sm" />

            {/* Totals */}
            <div className="flex flex-col gap-space-xs py-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="text-on-surface font-medium tabular-nums">
                  RM{order.total.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Counter Pickup Fulfillment</span>
                <span className="text-secondary font-bold uppercase font-label-sm text-label-sm">
                  Free
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Sales &amp; Service Tax (6% incl.)</span>
                <span className="text-on-surface font-medium">Included</span>
              </div>
              <div className="h-[1px] w-full bg-surface-container-highest my-space-xs" />
              <div className="flex justify-between items-baseline pt-space-xs">
                <span className="font-headline-sm text-headline-sm text-on-surface">
                  Total Amount
                </span>
                <span className="font-headline-md text-headline-md text-primary font-bold tracking-tight tabular-nums">
                  RM{order.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment & Customer Metadata Matrix */}
          <div className="mt-space-lg bg-surface-container rounded-lg p-space-md grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <span className="font-eyebrow text-eyebrow uppercase text-on-surface-variant tracking-[0.16em]">
                Payment Selected
              </span>
              <div className="flex items-center gap-space-xs mt-1 flex-wrap">
                <span className="font-body-md text-body-md font-semibold text-primary">
                  {paymentDisplay.title}
                </span>
                <span className="bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {paymentDisplay.badge}
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {paymentDisplay.note}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-eyebrow text-eyebrow uppercase text-on-surface-variant tracking-[0.16em]">
                Order Contact
              </span>
              <div className="flex items-center gap-space-xs mt-1">
                <span className="material-symbols-outlined text-headline-sm text-secondary">
                  person
                </span>
                <span className="font-body-md text-body-md font-semibold text-primary">
                  {order.name}
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {order.phone}
              </span>
            </div>
          </div>

          {order.instructions && (
            <div className="mt-4 p-3 rounded-lg bg-surface-container text-body-sm text-on-surface-variant">
              <span className="font-semibold text-primary">Pickup Note: </span>
              {order.instructions}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-space-xl flex flex-col sm:flex-row items-center gap-space-md justify-center">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm min-h-[44px] px-8 py-3 rounded-full bg-primary hover:bg-secondary text-surface font-button-text text-button-text uppercase tracking-[0.08em] shadow-sm transition-all group cursor-pointer whitespace-nowrap"
            >
              <span>BACK TO MENU</span>
              <span className="material-symbols-outlined text-label-md group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={handleViewOrderHistory}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm min-h-[44px] px-8 py-3 rounded-full bg-transparent hover:bg-surface-container text-primary font-button-text text-button-text uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-label-md">history</span>
              <span>VIEW ORDER HISTORY</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

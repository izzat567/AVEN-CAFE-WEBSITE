import React, { useEffect, useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { DESIGN_IMAGES, MENU_ITEMS } from '../data/catalog';
import {
  validateConfirmPassword,
  validateName,
  validatePassword,
  validatePhone,
} from '../lib/validation';
import {
  MenuItem,
  OrderStatus,
  PageRoute,
  ProfileTab,
  PublicUser,
  StoredOrder,
} from '../types';

interface ProfilePageProps {
  user: PublicUser;
  orders: StoredOrder[];
  onUpdateProfile: (details: { name: string; phone?: string }) => void;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
  onLogout: () => void;
  onAddToCart: (item: MenuItem) => void;
  onNavigate: (route: PageRoute) => void;
}

export function computeOrderStatus(order: StoredOrder, nowMs = Date.now()): OrderStatus {
  const createdMs = new Date(order.createdAt).getTime();
  const pickupMs = new Date(order.pickupTime).getTime();

  if (!Number.isNaN(pickupMs) && nowMs >= pickupMs) {
    return 'Completed';
  }
  if (!Number.isNaN(createdMs) && nowMs - createdMs < 5 * 60 * 1000) {
    return 'Received';
  }
  if (!Number.isNaN(createdMs) && !Number.isNaN(pickupMs)) {
    const totalWindow = pickupMs - createdMs;
    const readyThreshold =
      totalWindow > 10 * 60 * 1000
        ? pickupMs - 5 * 60 * 1000
        : createdMs + totalWindow * 0.65;
    if (nowMs < Math.max(createdMs + 5 * 60 * 1000, readyThreshold)) {
      return 'Preparing';
    }
    return 'Ready for pickup';
  }
  return 'Preparing';
}

function formatPaymentLabel(payment: StoredOrder['payment']): string {
  if (payment === 'counter') return 'Pay at Counter';
  if (payment === 'card') return 'Credit Card';
  return 'QR Pay';
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  user,
  orders,
  onUpdateProfile,
  onChangePassword,
  onLogout,
  onAddToCart,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [expandedOrderNo, setExpandedOrderNo] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [addedRec, setAddedRec] = useState(false);

  // Account Details form state
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone ?? '');
  const [detailsTouched, setDetailsTouched] = useState<{ name?: boolean; phone?: boolean }>({});
  const [detailsErrors, setDetailsErrors] = useState<{ name?: string; phone?: string }>({});
  const [detailsErrorBanner, setDetailsErrorBanner] = useState<string | null>(null);
  const [detailsSaved, setDetailsSaved] = useState(false);

  // Change password form state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passTouched, setPassTouched] = useState<{
    curr?: boolean;
    next?: boolean;
    confirm?: boolean;
  }>({});
  const [passErrors, setPassErrors] = useState<{
    curr?: string;
    next?: string;
    confirm?: string;
  }>({});
  const [passStatus, setPassStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const [passSubmitting, setPassSubmitting] = useState(false);

  useEffect(() => {
    setEditName(user.name);
    setEditPhone(user.phone ?? '');
  }, [user]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const signatureBeans = MENU_ITEMS.find((i) => i.id === 'beans-signature-250g')!;
  const firstName = user.name.trim().split(/\s+/)[0] || 'Member';
  const initial = firstName.charAt(0).toUpperCase();

  const memberSinceLabel = useMemo(() => {
    const dt = new Date(user.createdAt);
    if (Number.isNaN(dt.getTime())) return 'Recent member';
    return dt.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  }, [user.createdAt]);

  const userOrders = useMemo(() => {
    return orders
      .filter((o) => o.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, user.id]);

  const ordersWithStatus = useMemo(
    () =>
      userOrders.map((order) => ({
        order,
        computedStatus: computeOrderStatus(order, nowMs),
      })),
    [userOrders, nowMs]
  );

  const filteredOrders = ordersWithStatus.filter(({ computedStatus }) => {
    if (orderFilter === 'active') return computedStatus !== 'Completed';
    if (orderFilter === 'completed') return computedStatus === 'Completed';
    return true;
  });

  const validateProfilePhone = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed && !user.phone) {
      return undefined;
    }
    return validatePhone(val) ?? undefined;
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(editName, 'Full name') ?? undefined;
    const phoneErr = validateProfilePhone(editPhone);
    setDetailsTouched({ name: true, phone: true });
    setDetailsErrors({ name: nameErr, phone: phoneErr });

    if (nameErr || phoneErr) {
      setDetailsSaved(false);
      setDetailsErrorBanner('Please fix the highlighted fields before saving.');
      return;
    }

    setDetailsErrorBanner(null);
    onUpdateProfile({
      name: editName.trim(),
      phone: editPhone.trim() || undefined,
    });
    setDetailsSaved(true);
    window.setTimeout(() => setDetailsSaved(false), 3000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passSubmitting) return;

    const currErr = currPass ? undefined : 'Current password is required.';
    const nextErr = validatePassword(newPass) ?? undefined;
    const confirmErr = validateConfirmPassword(newPass, confirmPass) ?? undefined;

    setPassTouched({ curr: true, next: true, confirm: true });
    setPassErrors({ curr: currErr, next: nextErr, confirm: confirmErr });

    if (currErr || nextErr || confirmErr) {
      setPassStatus({ type: 'error', text: 'Please fix the highlighted fields below.' });
      return;
    }

    setPassSubmitting(true);
    try {
      const err = await onChangePassword(currPass, newPass);
      if (err) {
        setPassStatus({ type: 'error', text: err });
        return;
      }
      setPassStatus({ type: 'success', text: 'Password updated successfully.' });
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
      setPassTouched({});
      setPassErrors({});
    } finally {
      setPassSubmitting(false);
    }
  };

  const handleAddRecommendation = () => {
    onAddToCart(signatureBeans);
    setAddedRec(true);
    window.setTimeout(() => setAddedRec(false), 1200);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Profile Welcome Banner */}
      <section className="relative w-full bg-surface-container py-space-xl overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-24 w-80 h-80 pointer-events-none opacity-10 text-primary flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[360px] select-none leading-none">
            eco
          </span>
        </div>
        <div
          aria-hidden="true"
          className="absolute left-1/3 -bottom-20 w-64 h-64 pointer-events-none opacity-5 text-secondary flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[260px] select-none leading-none">
            local_cafe
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-space-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-[0.2em]">
                  My Account &amp; Sanctuary
                </span>
              </div>
              <h1 className="font-display-hero text-headline-lg md:text-display-hero text-primary tracking-tight">
                Hello, {firstName}
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mt-space-xs">
                Manage your account details, review your Batu Pahat counter pickup orders, and update your password.
              </p>
            </div>

            <div className="flex items-center gap-space-sm self-start md:self-auto">
              <button
                type="button"
                onClick={onLogout}
                className="group inline-flex items-center gap-space-xs px-5 py-2.5 rounded-full bg-surface-container-low text-primary hover:bg-primary hover:text-surface transition-all duration-200 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-sm text-secondary group-hover:text-surface transition-colors">
                  logout
                </span>
                <span className="font-button-text text-button-text uppercase tracking-[0.08em]">
                  Log Out
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Profile Workspace */}
      <section className="w-full bg-surface py-space-xl">
        <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
            {/* Left Sidebar Column */}
            <aside className="lg:col-span-4 flex flex-col gap-space-lg">
              {/* Member Passport Card */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
                <div className="flex items-center gap-space-md mb-space-md">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-primary-container text-surface-container flex items-center justify-center font-headline-md text-headline-md font-bold shadow-sm">
                      {initial}
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline-sm text-headline-sm text-primary truncate">
                      {user.name}
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {user.email}
                    </span>
                    <span className="font-label-sm text-label-sm text-secondary mt-0.5">
                      Member since {memberSinceLabel}
                    </span>
                  </div>
                </div>

                {/* Vertical Tab Navigation */}
                <nav aria-label="Account Settings Navigation" className="flex flex-col gap-1.5 pt-space-sm">
                  {(
                    [
                      { id: 'details', icon: 'person', label: 'Account Details' },
                      { id: 'orders', icon: 'receipt_long', label: 'Order History' },
                      { id: 'password', icon: 'lock_reset', label: 'Change Password' },
                    ] as { id: ProfileTab; icon: string; label: string }[]
                  ).map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center justify-between px-space-md py-3 rounded-lg transition-colors group cursor-pointer text-left ${
                          isActive
                            ? 'bg-primary-container text-surface-container-lowest shadow-sm'
                            : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
                        }`}
                      >
                        <div className="flex items-center gap-space-sm">
                          <span
                            className={`material-symbols-outlined text-body-lg ${
                              isActive
                                ? 'material-symbols-filled text-tertiary-fixed-dim'
                                : 'text-secondary group-hover:text-primary'
                            }`}
                          >
                            {tab.icon}
                          </span>
                          <span
                            className={`font-label-md text-label-md ${
                              isActive ? 'font-bold tracking-wide' : ''
                            }`}
                          >
                            {tab.label}
                          </span>
                        </div>
                        {isActive ? (
                          <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" />
                        ) : (
                          <span className="material-symbols-outlined text-sm opacity-40 group-hover:opacity-100 transition-opacity">
                            arrow_forward_ios
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Physical Roastery Card */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-body-lg">storefront</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-md text-label-md text-primary font-semibold">
                    Parit Raja Roastery
                  </span>
                  <span className="font-body-sm text-body-sm text-secondary truncate">
                    Jalan Penggaram, Batu Pahat
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                    Mon–Sat 8:00 AM – 10:00 PM · Sun 9:00 AM – 6:00 PM
                  </span>
                </div>
              </div>
            </aside>

            {/* Right Main Content Column */}
            <div className="lg:col-span-8 flex flex-col gap-space-lg">
              {activeTab === 'orders' && (
                <div className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-headline-md text-headline-md text-primary font-bold">
                          Order History
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-secondary font-label-sm text-label-sm font-semibold tabular-nums">
                          {userOrders.length} {userOrders.length === 1 ? 'Order' : 'Orders'}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                        Review counter pickup schedules, live status, and order details.
                      </p>
                    </div>

                    {userOrders.length > 0 && (
                      <div className="flex items-center gap-1.5 self-start sm:self-auto bg-surface-container-low p-1 rounded-lg">
                        {(
                          [
                            { key: 'all', label: 'All' },
                            { key: 'active', label: 'Active' },
                            { key: 'completed', label: 'Completed' },
                          ] as { key: 'all' | 'active' | 'completed'; label: string }[]
                        ).map((f) => (
                          <button
                            key={f.key}
                            type="button"
                            onClick={() => setOrderFilter(f.key)}
                            className={`px-3 py-1 rounded font-label-sm text-label-sm uppercase tracking-wider transition-colors cursor-pointer ${
                              orderFilter === f.key
                                ? 'bg-primary-container text-surface-container-lowest font-bold'
                                : 'text-on-surface-variant hover:text-primary'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {userOrders.length === 0 ? (
                    <div className="py-10 flex flex-col items-center text-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-2xl">receipt_long</span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                        No orders yet. Your first order is one tap away.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('menu')}
                        className="h-11 px-7 rounded-full bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-wider hover:bg-primary transition-colors cursor-pointer"
                      >
                        BROWSE THE MENU →
                      </button>
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="py-8 text-center font-body-md text-body-md text-on-surface-variant">
                      No {orderFilter} orders found.
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-surface-container-low text-secondary font-eyebrow text-eyebrow tracking-[0.14em] uppercase">
                            <th className="py-3 px-space-md rounded-l-lg font-semibold" scope="col">
                              Order No.
                            </th>
                            <th className="py-3 px-space-md font-semibold" scope="col">
                              Date
                            </th>
                            <th className="py-3 px-space-md font-semibold" scope="col">
                              Items
                            </th>
                            <th className="py-3 px-space-md font-semibold" scope="col">
                              Total
                            </th>
                            <th className="py-3 px-space-md font-semibold" scope="col">
                              Status
                            </th>
                            <th
                              className="py-3 px-space-md text-right rounded-r-lg font-semibold"
                              scope="col"
                            >
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredOrders.map(({ order, computedStatus }) => {
                            const totalQty = order.items.reduce((s, i) => s + i.qty, 0);
                            const itemNames = order.items.map((i) => i.name).join(', ');
                            const isActive = computedStatus !== 'Completed';
                            const isExpanded = expandedOrderNo === order.orderNo;
                            const createdDate = new Date(order.createdAt);
                            const pickupDate = new Date(order.pickupTime);

                            return (
                              <React.Fragment key={order.orderNo}>
                                <tr className="group hover:bg-surface-container-low/60 transition-colors">
                                  <td className="py-space-md px-space-md align-top">
                                    <span className="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">
                                      {order.orderNo}
                                    </span>
                                    <span className="font-label-sm text-label-sm text-secondary block mt-0.5">
                                      Counter Pickup
                                    </span>
                                  </td>
                                  <td className="py-space-md px-space-md align-top font-body-sm text-body-sm text-on-surface whitespace-nowrap">
                                    {createdDate.toLocaleDateString('en-GB', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                    <span className="block font-label-sm text-label-sm text-on-surface-variant">
                                      Pickup{' '}
                                      {pickupDate.toLocaleTimeString('en-US', {
                                        hour: 'numeric',
                                        minute: '2-digit',
                                      })}
                                    </span>
                                  </td>
                                  <td className="py-space-md px-space-md align-top max-w-[220px]">
                                    <span className="font-label-md text-label-md text-primary font-semibold block tabular-nums">
                                      {totalQty} {totalQty === 1 ? 'item' : 'items'}
                                    </span>
                                    <p
                                      className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5"
                                      title={itemNames}
                                    >
                                      {itemNames}
                                    </p>
                                  </td>
                                  <td className="py-space-md px-space-md align-top whitespace-nowrap">
                                    <span className="font-label-md text-label-md text-primary font-bold tabular-nums">
                                      RM{order.total.toFixed(2)}
                                    </span>
                                    <span className="block font-label-sm text-label-sm text-secondary">
                                      {formatPaymentLabel(order.payment)}
                                    </span>
                                  </td>
                                  <td className="py-space-md px-space-md align-top whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm font-bold tracking-wide ${
                                        isActive
                                          ? 'bg-tertiary-fixed text-primary'
                                          : 'bg-surface-container-high text-on-surface-variant font-semibold'
                                      }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          isActive ? 'bg-primary' : 'bg-secondary'
                                        }`}
                                      />
                                      <span>{computedStatus}</span>
                                    </span>
                                  </td>
                                  <td className="py-space-md px-space-md align-top text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      aria-expanded={isExpanded}
                                      onClick={() =>
                                        setExpandedOrderNo((prev) =>
                                          prev === order.orderNo ? null : order.orderNo
                                        )
                                      }
                                      className="inline-flex items-center gap-1 text-primary hover:text-secondary font-button-text text-button-text uppercase tracking-wider transition-all duration-200 cursor-pointer"
                                    >
                                      <span>{isExpanded ? 'Hide' : 'View'}</span>
                                      <span className="material-symbols-outlined text-sm">
                                        {isExpanded ? 'expand_less' : 'expand_more'}
                                      </span>
                                    </button>
                                  </td>
                                </tr>

                                {isExpanded && (
                                  <tr>
                                    <td colSpan={6} className="pb-space-md px-space-md">
                                      <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
                                          <span>
                                            <strong className="text-primary">Contact:</strong> {order.name} ({order.phone})
                                          </span>
                                          <span>
                                            <strong className="text-primary">Payment:</strong>{' '}
                                            {formatPaymentLabel(order.payment)}
                                          </span>
                                        </div>
                                        <div className="divide-y divide-surface-variant/60">
                                          {order.items.map((line) => (
                                            <div
                                              key={line.id}
                                              className="py-2 flex items-center justify-between text-body-sm"
                                            >
                                              <span className="text-on-surface">
                                                <strong className="text-primary">{line.qty}×</strong> {line.name}
                                              </span>
                                              <span className="text-primary font-semibold tabular-nums">
                                                RM{(line.price * line.qty).toFixed(2)}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                        {order.instructions && (
                                          <p className="text-body-sm text-on-surface-variant">
                                            <strong className="text-primary">Note:</strong> {order.instructions}
                                          </p>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="mt-space-lg pt-space-md flex flex-col sm:flex-row items-center justify-between text-on-surface-variant font-label-sm text-label-sm gap-space-sm bg-surface-container-low/40 p-space-md rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-sm">
                        schedule
                      </span>
                      <span>
                        Freshly brewed to order at our Batu Pahat counter.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('menu')}
                      className="text-primary hover:text-secondary font-button-text uppercase tracking-wider transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Place New Pickup Order</span>
                      <span className="material-symbols-outlined text-xs">arrow_forward</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                  <h2 className="font-headline-md text-headline-md text-primary font-bold mb-1">
                    Account Details
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-1.5">
                    Update your pickup notification details and contact information.
                  </p>
                  <p className="font-label-sm text-label-sm text-secondary mb-6">
                    Signed in with{' '}
                    {user.providers.length > 0
                      ? user.providers
                          .map((p) =>
                            p === 'password' ? 'Email' : p === 'google' ? 'Google' : 'Apple'
                          )
                          .join(' / ')
                      : 'Email'}
                  </p>
                  <form className="flex flex-col gap-5" onSubmit={handleSaveDetails} noValidate>
                    {detailsErrorBanner && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                        <span>{detailsErrorBanner}</span>
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="prof-name">
                        Full Name <span className="text-error">*</span>
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        value={editName}
                        onChange={(e) => {
                          const next = e.target.value;
                          setEditName(next);
                          if (detailsTouched.name) {
                            setDetailsErrors((prev) => ({
                              ...prev,
                              name: validateName(next, 'Full name') ?? undefined,
                            }));
                          }
                        }}
                        onBlur={() => {
                          setDetailsTouched((prev) => ({ ...prev, name: true }));
                          setDetailsErrors((prev) => ({
                            ...prev,
                            name: validateName(editName, 'Full name') ?? undefined,
                          }));
                        }}
                        aria-invalid={Boolean(detailsTouched.name && detailsErrors.name)}
                        aria-describedby={
                          detailsTouched.name && detailsErrors.name ? 'prof-name-error' : undefined
                        }
                        className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container ${
                          detailsTouched.name && detailsErrors.name ? 'ring-2 ring-error' : ''
                        }`}
                      />
                      {detailsTouched.name && detailsErrors.name && (
                        <p id="prof-name-error" className="font-body-sm text-body-sm text-error">
                          {detailsErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="prof-email">
                        Email Address
                      </label>
                      <input
                        id="prof-email"
                        type="email"
                        value={user.email}
                        readOnly
                        disabled
                        className="w-full h-12 px-4 rounded-lg bg-surface-container text-on-surface-variant cursor-not-allowed opacity-80"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="prof-phone">
                        Phone Number (MY +60){' '}
                        {user.phone ? (
                          <span className="text-error">*</span>
                        ) : (
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                            (Optional until first checkout)
                          </span>
                        )}
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={editPhone}
                        placeholder="012-345 6789"
                        onChange={(e) => {
                          const next = e.target.value;
                          setEditPhone(next);
                          if (detailsTouched.phone) {
                            setDetailsErrors((prev) => ({
                              ...prev,
                              phone: validateProfilePhone(next),
                            }));
                          }
                        }}
                        onBlur={() => {
                          setDetailsTouched((prev) => ({ ...prev, phone: true }));
                          setDetailsErrors((prev) => ({
                            ...prev,
                            phone: validateProfilePhone(editPhone),
                          }));
                        }}
                        aria-invalid={Boolean(detailsTouched.phone && detailsErrors.phone)}
                        aria-describedby={
                          detailsTouched.phone && detailsErrors.phone
                            ? 'prof-phone-error'
                            : undefined
                        }
                        className={`w-full h-12 px-4 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container ${
                          detailsTouched.phone && detailsErrors.phone ? 'ring-2 ring-error' : ''
                        }`}
                      />
                      {detailsTouched.phone && detailsErrors.phone && (
                        <p id="prof-phone-error" className="font-body-sm text-body-sm text-error">
                          {detailsErrors.phone}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 pt-2 flex-wrap">
                      <button
                        type="submit"
                        className="px-7 py-3 rounded-full bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-wider hover:bg-primary transition-colors cursor-pointer"
                      >
                        Save Changes
                      </button>
                      {detailsSaved && (
                        <span role="status" className="text-secondary font-label-md flex items-center gap-1">
                          <span className="material-symbols-outlined text-base">check_circle</span>
                          Profile updated
                        </span>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'password' && (
                <div className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
                  <h2 className="font-headline-md text-headline-md text-primary font-bold mb-1">
                    Change Password
                  </h2>
                  {!user.hasPassword ? (
                    <div className="mt-4 p-4 rounded-lg bg-surface-container-low text-on-surface-variant font-body-md text-body-md flex items-center gap-3">
                      <span className="material-symbols-outlined text-secondary text-[22px] shrink-0">
                        info
                      </span>
                      <span>
                        Your account uses Google/Apple sign-in. Password is managed by your provider.
                      </span>
                    </div>
                  ) : (
                    <>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
                        Keep your AVEN account secure with a strong password (min 8 chars, letters &amp; numbers).
                      </p>
                      <form className="flex flex-col gap-5" onSubmit={handleChangePassword} noValidate>
                    {passStatus && (
                      <div
                        role={passStatus.type === 'error' ? 'alert' : 'status'}
                        className={`p-3 rounded-lg text-body-sm flex items-center gap-2 ${
                          passStatus.type === 'error'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px] shrink-0">
                          {passStatus.type === 'error' ? 'error' : 'check_circle'}
                        </span>
                        <span>{passStatus.text}</span>
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="cp-current">
                        Current Password <span className="text-error">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="cp-current"
                          type={showCurr ? 'text' : 'password'}
                          value={currPass}
                          onChange={(e) => {
                            const next = e.target.value;
                            setCurrPass(next);
                            if (passTouched.curr) {
                              setPassErrors((prev) => ({
                                ...prev,
                                curr: next ? undefined : 'Current password is required.',
                              }));
                            }
                          }}
                          onBlur={() => {
                            setPassTouched((prev) => ({ ...prev, curr: true }));
                            setPassErrors((prev) => ({
                              ...prev,
                              curr: currPass ? undefined : 'Current password is required.',
                            }));
                          }}
                          aria-invalid={Boolean(passTouched.curr && passErrors.curr)}
                          aria-describedby={
                            passTouched.curr && passErrors.curr ? 'cp-current-error' : undefined
                          }
                          className={`w-full h-12 pl-4 pr-11 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container ${
                            passTouched.curr && passErrors.curr ? 'ring-2 ring-error' : ''
                          }`}
                        />
                        <button
                          type="button"
                          aria-label="Toggle current password visibility"
                          onClick={() => setShowCurr((p) => !p)}
                          className="absolute right-3 text-outline hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showCurr ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {passTouched.curr && passErrors.curr && (
                        <p id="cp-current-error" className="font-body-sm text-body-sm text-error">
                          {passErrors.curr}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="cp-new">
                        New Password <span className="text-error">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="cp-new"
                          type={showNew ? 'text' : 'password'}
                          value={newPass}
                          onChange={(e) => {
                            const next = e.target.value;
                            setNewPass(next);
                            if (passTouched.next) {
                              setPassErrors((prev) => ({
                                ...prev,
                                next: validatePassword(next) ?? undefined,
                                confirm: passTouched.confirm
                                  ? validateConfirmPassword(next, confirmPass) ?? undefined
                                  : prev.confirm,
                              }));
                            }
                          }}
                          onBlur={() => {
                            setPassTouched((prev) => ({ ...prev, next: true }));
                            setPassErrors((prev) => ({
                              ...prev,
                              next: validatePassword(newPass) ?? undefined,
                            }));
                          }}
                          aria-invalid={Boolean(passTouched.next && passErrors.next)}
                          aria-describedby={
                            passTouched.next && passErrors.next ? 'cp-new-error' : undefined
                          }
                          className={`w-full h-12 pl-4 pr-11 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container ${
                            passTouched.next && passErrors.next ? 'ring-2 ring-error' : ''
                          }`}
                        />
                        <button
                          type="button"
                          aria-label="Toggle new password visibility"
                          onClick={() => setShowNew((p) => !p)}
                          className="absolute right-3 text-outline hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showNew ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {passTouched.next && passErrors.next && (
                        <p id="cp-new-error" className="font-body-sm text-body-sm text-error">
                          {passErrors.next}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-md text-label-md text-primary" htmlFor="cp-confirm">
                        Confirm New Password <span className="text-error">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="cp-confirm"
                          type={showConfirm ? 'text' : 'password'}
                          value={confirmPass}
                          onChange={(e) => {
                            const next = e.target.value;
                            setConfirmPass(next);
                            if (passTouched.confirm) {
                              setPassErrors((prev) => ({
                                ...prev,
                                confirm: validateConfirmPassword(newPass, next) ?? undefined,
                              }));
                            }
                          }}
                          onBlur={() => {
                            setPassTouched((prev) => ({ ...prev, confirm: true }));
                            setPassErrors((prev) => ({
                              ...prev,
                              confirm: validateConfirmPassword(newPass, confirmPass) ?? undefined,
                            }));
                          }}
                          aria-invalid={Boolean(passTouched.confirm && passErrors.confirm)}
                          aria-describedby={
                            passTouched.confirm && passErrors.confirm
                              ? 'cp-confirm-error'
                              : undefined
                          }
                          className={`w-full h-12 pl-4 pr-11 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container ${
                            passTouched.confirm && passErrors.confirm ? 'ring-2 ring-error' : ''
                          }`}
                        />
                        <button
                          type="button"
                          aria-label="Toggle confirm password visibility"
                          onClick={() => setShowConfirm((p) => !p)}
                          className="absolute right-3 text-outline hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showConfirm ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {passTouched.confirm && passErrors.confirm && (
                        <p id="cp-confirm-error" className="font-body-sm text-body-sm text-error">
                          {passErrors.confirm}
                        </p>
                      )}
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={passSubmitting}
                        className="px-7 py-3 rounded-full bg-primary-container text-surface-container font-button-text text-button-text uppercase tracking-wider hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {passSubmitting ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                    </>
                  )}
                </div>
              )}

              {/* Counter Notice Banner */}
              <div className="bg-surface-container-high rounded-xl p-space-lg shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
                <div className="flex items-start gap-space-md">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-tertiary-fixed-dim flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-body-lg">support_agent</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary">
                      Need changes to a pending pickup?
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-xl">
                      Contact our barista counter directly at{' '}
                      <a
                        href="tel:+60128849210"
                        className="text-primary font-bold hover:underline"
                      >
                        +60 12-884 9210
                      </a>{' '}
                      or quote your order number upon arriving at our Jalan Penggaram bar.
                    </p>
                  </div>
                </div>
                <a
                  href="tel:+60128849210"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-surface font-button-text text-button-text uppercase tracking-wider shadow-sm hover:bg-secondary transition-all whitespace-nowrap self-stretch sm:self-auto text-center"
                >
                  <span>Call Roastery</span>
                  <span className="material-symbols-outlined text-sm">call</span>
                </a>
              </div>

              {/* Featured Seasonal Roast Suggestion */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-space-lg">
                <div className="flex items-center gap-space-md">
                  <div className="w-16 h-16 rounded-lg bg-surface-container overflow-hidden shrink-0 relative">
                    <ResilientImage
                      src={DESIGN_IMAGES.beanRecommendation}
                      alt="AVEN Signature Blend coffee beans"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="font-eyebrow text-eyebrow text-secondary uppercase tracking-widest">
                      Barista&apos;s Recommendation
                    </span>
                    <h4 className="font-headline-sm text-headline-sm text-primary">
                      AVEN Signature Blend (250g)
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Medium Roast with smooth notes of dark chocolate, hazelnut, and brown sugar.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddRecommendation}
                  className={`w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-button-text text-button-text uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    addedRec
                      ? 'bg-secondary text-surface'
                      : 'bg-surface-container text-primary hover:bg-primary hover:text-surface'
                  }`}
                >
                  <span>{addedRec ? 'Added to Cart ✓' : 'Add to Next Pickup →'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

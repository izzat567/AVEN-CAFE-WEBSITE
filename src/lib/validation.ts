/**
 * Shared validation helpers for forms across Auth, Checkout, Profile, and Contact.
 */

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function stripPhone(value: string): string {
  return value.replace(/[\s-]+/g, '');
}

export function validatePhone(value: string): string | null {
  const stripped = stripPhone(value.trim());
  if (!stripped) return 'Phone number is required.';
  if (!/^(\+?60|0)1[0-9]{8,9}$/.test(stripped)) {
    return 'Enter a valid Malaysian mobile number (e.g. 012-345 6789 or +60 12-345 6789).';
  }
  return null;
}

export function validateName(value: string, label = 'Full name'): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return 'Password is required.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) return 'Please confirm your password.';
  if (password !== confirm) return 'Passwords do not match.';
  return null;
}

/**
 * Opening hours:
 * Mon–Sat (day 1..6): 08:00 – 22:00
 * Sun (day 0): 09:00 – 18:00
 */
export function getOpeningHoursForDate(date: Date): {
  openHour: number;
  openMin: number;
  closeHour: number;
  closeMin: number;
  label: string;
} {
  const isSunday = date.getDay() === 0;
  if (isSunday) {
    return {
      openHour: 9,
      openMin: 0,
      closeHour: 18,
      closeMin: 0,
      label: '9:00 AM – 6:00 PM (Sunday)',
    };
  }
  return {
    openHour: 8,
    openMin: 0,
    closeHour: 22,
    closeMin: 0,
    label: '8:00 AM – 10:00 PM (Mon – Sat)',
  };
}

/**
 * Returns default HH:MM string for today's pickup time input.
 * Picks max(now + 20 mins, openTime) rounded up to next 5-minute mark.
 */
export function getDefaultPickupTimeHHMM(now = new Date()): string {
  const hours = getOpeningHoursForDate(now);
  const openMins = hours.openHour * 60 + hours.openMin;
  const closeMins = hours.closeHour * 60 + hours.closeMin;
  const minValidMins = now.getHours() * 60 + now.getMinutes() + 15;
  const candidate = Math.max(openMins, minValidMins + 5);
  const rounded = Math.ceil(candidate / 5) * 5;
  const clamped = Math.min(rounded, closeMins);
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Converts HH:MM (today) to Date object on today's local date.
 */
export function pickupHHMMToTodayDate(hhmm: string, now = new Date()): Date | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
}

/**
 * Validates HH:MM pickup time for today:
 * - Required
 * - Today only (via HH:MM on today)
 * - Within opening hours (Mon-Sat 08:00-22:00, Sun 09:00-18:00)
 * - At least 15 minutes from now
 */
export function validatePickupTime(hhmm: string, now = new Date()): string | null {
  if (!hhmm.trim()) return 'Preferred pickup time is required.';
  const target = pickupHHMMToTodayDate(hhmm, now);
  if (!target) return 'Please select a valid time.';

  const hours = getOpeningHoursForDate(now);
  const openDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours.openHour,
    hours.openMin,
    0,
    0
  );
  const closeDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours.closeHour,
    hours.closeMin,
    0,
    0
  );

  if (target < openDate || target > closeDate) {
    return `Pickup time must be within today's opening hours (${hours.label}).`;
  }

  const minAllowed = new Date(now.getTime() + 15 * 60 * 1000);
  // Allow 1-minute tolerance on seconds so a rounded 15-minute choice isn't tripped by seconds
  if (target.getTime() < minAllowed.getTime() - 59 * 1000) {
    return 'Pickup time must be at least 15 minutes from now.';
  }

  return null;
}

export function validateCardNumber(value: string): string | null {
  const digits = value.replace(/\s+/g, '');
  if (!digits) return 'Card number is required.';
  if (!/^\d{16}$/.test(digits)) return 'Enter a 16-digit card number.';
  return null;
}

export function validateCardExpiry(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Expiry date is required.';
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(trimmed);
  if (!match) return 'Use MM/YY format.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();
  const expEnd = new Date(year, month, 0, 23, 59, 59);
  if (expEnd < now) return 'Card has expired.';
  return null;
}

export function validateCardCvv(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'CVV is required.';
  if (!/^\d{3,4}$/.test(trimmed)) return 'CVV must be 3 or 4 digits.';
  return null;
}

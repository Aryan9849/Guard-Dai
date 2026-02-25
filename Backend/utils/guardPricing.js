// src/utils/guardPricing.js

export const PRIORITY_MULTIPLIER = {
  high: 1.35,
  medium: 1.15,
  low: 1.0,
};

export const SHIFT_BASE_RATE = {
  day: 1500,
  night: 1700,
  full: 2700,
};

export function calculateTaskPrice({ days = 1, priority = "medium", shift = "day" }) {
  const safeDays = Math.max(1, Number(days || 1));

  const base = SHIFT_BASE_RATE[shift] || SHIFT_BASE_RATE.day;
  const multiplier = PRIORITY_MULTIPLIER[priority] || PRIORITY_MULTIPLIER.medium;

  const rawTotal = base * safeDays * multiplier;

  // Round to nearest 50
  const rounded = Math.round(rawTotal / 50) * 50;

  return {
    basePerDay: base,
    multiplier,
    days: safeDays,
    total: rounded,
  };
}

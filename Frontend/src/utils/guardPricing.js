/**
 * =========================================================
 * Guard Dai Pricing Model (simple but realistic)
 * =========================================================
 *
 * Rules:
 * - Priority affects price
 * - Shift affects price
 * - Days affects total
 * - Rounded to nearest 50 for premium feel
 */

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

/**
 * Calculates pricing for a guard request
 * @param {Object} params
 * @param {number} params.days - number of days
 * @param {string} params.priority - low|medium|high
 * @param {string} params.shift - day|night|full
 * @returns {Object} { basePerDay, multiplier, days, total }
 */
export function calculateTaskPrice({ days = 1, priority = "medium", shift = "day" }) {
  const safeDays = Math.max(1, Number(days || 1));
  const basePerDay = SHIFT_BASE_RATE[shift] || SHIFT_BASE_RATE.day;
  const multiplier = PRIORITY_MULTIPLIER[priority] || PRIORITY_MULTIPLIER.medium;

  const rawTotal = basePerDay * safeDays * multiplier;
  const total = Math.round(rawTotal / 50) * 50;

  return { basePerDay, multiplier, days: safeDays, total };
}

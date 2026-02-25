export const calculatePricing = ({ shift, priority, days }) => {
  const baseMap = {
    day: 1000,
    night: 1200,
    full: 2000,
  };

  const multiplierMap = {
    low: 1.0,
    medium: 1.25,
    high: 1.6,
  };

  const basePerDay = baseMap[shift] || 1000;
  const multiplier = multiplierMap[priority] || 1.0;

  const total = Math.round(basePerDay * multiplier * days);

  return {
    basePerDay,
    multiplier,
    total,
  };
};

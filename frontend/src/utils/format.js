export const formatCurrency = (value, locale = 'en-US', currency = 'USD') => {
  const num = Number(value ?? 0);
  if (!isFinite(num)) return '';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `$${num}`;
  }
};

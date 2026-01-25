export function getValueByPath(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => {
    if (acc && acc[key] !== undefined) {
      return acc[key];
    }
    return undefined;
  }, obj);
}

export function formatValue(value: any, format: string = 'string', label?: string) {
  if (value === undefined || value === null) return '-';

  const num = Number(value);
  if (isNaN(num)) {
    if (format === 'string') return String(value);
    if (typeof value === 'object') return '[Object]';
    return String(value);
  }

  // Detect currency from label (e.g. "INR", "USD", "Price (EUR)")
  let currencyCode = 'USD';
  if (label) {
    const match = label.match(/[A-Z]{3}/);
    if (match) currencyCode = match[0];
  }

  switch (format) {
    case 'currency':
      try {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currencyCode,
          minimumFractionDigits: 2,
          maximumFractionDigits: 8 // Allow high precision for crypto
        }).format(num);
      } catch {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
      }
    case 'percent':
      return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 2 }).format(num / 100);
    case 'number':
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 }).format(num);
    default:
      // Auto-detect if it should be an exchange rate (many decimals)
      if (num > 0 && num < 0.001 || (label && label.toLowerCase().includes('rate'))) {
        return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 }).format(num);
      }
      return new Intl.NumberFormat('en-US').format(num);
  }
}

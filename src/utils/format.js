/**
 * Formatting utilities
 */

/**
 * Format phone number (handles numbers and scientific notation strings)
 * Fixes issues with Excel/import converting phone numbers to scientific notation
 * e.g., "2,29014E+12" or "2.29E+13" -> "229014000000"
 *
 * @param {string|number} phone - Phone number (may be in scientific notation)
 * @returns {string} Formatted phone number
 */
export function formatPhone(phone) {
  if (!phone) return '';

  // If it's a number, convert to string without scientific notation
  if (typeof phone === 'number') {
    return phone.toLocaleString('en-US', { useGrouping: false });
  }

  const str = String(phone);

  // Check if it's a string in scientific notation (e.g., "2.29E+13", "2,29E+13", "2,29014E+12")
  if (/[eE][+-]?\d+/.test(str)) {
    // Parse and convert - handle both . and , as decimal separator
    const normalized = str.replace(',', '.');
    const num = parseFloat(normalized);
    if (!isNaN(num)) {
      return num.toLocaleString('en-US', { useGrouping: false });
    }
  }

  return str;
}

/**
 * Format a number as currency (FCFA)
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

/**
 * Format a date string to French locale
 * @param {string|Date} date - Date to format
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export function formatDate(date, options = {}) {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

/**
 * Format a percentage
 * @param {number} value - Value between 0 and 100
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted percentage string
 */
export function formatPercent(value, decimals = 0) {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format a duration in months to a human-readable string
 * @param {number} months - Duration in months
 * @param {string} fallback - Legacy string value to use as fallback
 * @returns {string} Formatted duration string (e.g., "2 ans", "18 mois")
 */
export function formatDuration(months, fallback = '') {
  if (!months && months !== 0) return fallback || '—';

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (years > 0 && remainingMonths === 0) {
    return years === 1 ? '1 an' : `${years} ans`;
  }
  if (years > 0 && remainingMonths > 0) {
    return `${years} an${years > 1 ? 's' : ''} ${remainingMonths} mois`;
  }
  return `${months} mois`;
}

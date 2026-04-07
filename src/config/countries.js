/**
 * Countries configuration
 * Used across the application for country selectors and flags
 */

// African countries (primary market)
export const AFRICAN_COUNTRIES = [
  { code: 'CI', name: 'Côte d\'Ivoire', flag: '🇨🇮' },
  { code: 'BJ', name: 'Bénin', flag: '🇧🇯' },
  { code: 'TG', name: 'Togo', flag: '🇹🇬' },
  { code: 'BF', name: 'Burkina Faso', flag: '🇧🇫' },
  { code: 'ML', name: 'Mali', flag: '🇲🇱' },
  { code: 'SN', name: 'Sénégal', flag: '🇸🇳' },
  { code: 'GN', name: 'Guinée', flag: '🇬🇳' },
  { code: 'NE', name: 'Niger', flag: '🇳🇪' },
  { code: 'CM', name: 'Cameroun', flag: '🇨🇲' },
  { code: 'GA', name: 'Gabon', flag: '🇬🇦' },
  { code: 'CG', name: 'Congo', flag: '🇨🇬' },
  { code: 'CD', name: 'RD Congo', flag: '🇨🇩' },
  { code: 'TD', name: 'Tchad', flag: '🇹🇩' },
  { code: 'MA', name: 'Maroc', flag: '🇲🇦' },
  { code: 'DZ', name: 'Algérie', flag: '🇩🇿' },
  { code: 'TN', name: 'Tunisie', flag: '🇹🇳' },
  { code: 'MU', name: 'Maurice', flag: '🇲🇺' },
  { code: 'MG', name: 'Madagascar', flag: '🇲🇬' },
  { code: 'RW', name: 'Rwanda', flag: '🇷🇼' },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
  { code: 'ZA', name: 'Afrique du Sud', flag: '🇿🇦' },
];

// International countries
export const INTERNATIONAL_COUNTRIES = [
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'BE', name: 'Belgique', flag: '🇧🇪' },
  { code: 'CH', name: 'Suisse', flag: '🇨🇭' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'US', name: 'États-Unis', flag: '🇺🇸' },
  { code: 'GB', name: 'Royaume-Uni', flag: '🇬🇧' },
  { code: 'DE', name: 'Allemagne', flag: '🇩🇪' },
  { code: 'AE', name: 'Émirats Arabes Unis', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapour', flag: '🇸🇬' },
  { code: 'JP', name: 'Japon', flag: '🇯🇵' },
  { code: 'CN', name: 'Chine', flag: '🇨🇳' },
];

// All countries combined (Africa first, then international)
export const ALL_COUNTRIES = [...AFRICAN_COUNTRIES, ...INTERNATIONAL_COUNTRIES];

// Get country by code
export function getCountryByCode(code) {
  return ALL_COUNTRIES.find(c => c.code === code);
}

// Get country name by code
export function getCountryName(code) {
  const country = getCountryByCode(code);
  return country ? country.name : code;
}

// Get country flag by code
export function getCountryFlag(code) {
  const country = getCountryByCode(code);
  return country ? country.flag : '🌍';
}

// Format country for display (flag + name)
export function formatCountry(code) {
  const country = getCountryByCode(code);
  if (!country) return code;
  return `${country.flag} ${country.name}`;
}

// Convert country name to code (for normalization)
export function countryNameToCode(name) {
  if (!name) return null;

  // Already a code?
  const byCode = ALL_COUNTRIES.find(c => c.code === name.toUpperCase());
  if (byCode) return byCode.code;

  // Search by name (case insensitive, accent insensitive)
  const normalizedName = name.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const byName = ALL_COUNTRIES.find(c => {
    const normalizedCountryName = c.name.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return normalizedCountryName === normalizedName ||
           normalizedCountryName.includes(normalizedName) ||
           normalizedName.includes(normalizedCountryName);
  });

  return byName ? byName.code : null;
}

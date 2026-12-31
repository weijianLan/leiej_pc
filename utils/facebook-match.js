export function formatPhoneForEvent(phone, areaCode = '') {
  let normalized = String(phone || '').replace(/\D/g, '');
  const countryCode = String(areaCode || '').replace(/\D/g, '');

  if (!normalized) return '';
  if (normalized.startsWith('00')) normalized = normalized.slice(2);

  if (countryCode && !normalized.startsWith(countryCode)) {
    normalized = countryCode + normalized.replace(/^0+/, '');
  }

  return normalized;
}

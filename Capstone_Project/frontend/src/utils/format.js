/**
 * Formats INR price cleanly in Indian style (lakh / crore / monthly rent).
 */
export function formatPrice(price, listingType) {
  const num = Number(price || 0);
  if (listingType === 'RENT') {
    return `₹${num.toLocaleString('en-IN')} a month`;
  }
  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, '')} crore`;
  }
  if (num >= 100000) {
    const lakh = num / 100000;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(1)} lakh`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
}

export function getApiError(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.message === 'Network Error') {
    return 'Cannot reach the Gadapa server. Make sure the backend services are running.';
  }
  return 'Something went wrong. Please try again.';
}

export const TONE_CYCLE = ['indigo', 'kumkum', 'leaf'];
export const HEIGHT_CYCLE = ['h-md', 'h-lg', 'h-sm'];

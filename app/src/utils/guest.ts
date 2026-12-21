export const DEFAULT_GUEST_NAME = 'Our Guest';
export const MAX_GUEST_NAME_LENGTH = 100;

/**
 * Reads and normalizes the guest name from the invitation URL.
 * URLSearchParams handles URL decoding for values such as `Team%20Lavicia`.
 */
export function getGuestName(search: string): string {
  const value = new URLSearchParams(search).get('to');
  const normalized = value?.trim().replace(/\s+/g, ' ');

  return (normalized || DEFAULT_GUEST_NAME).slice(0, MAX_GUEST_NAME_LENGTH);
}

export function hasGuestName(search: string): boolean {
  return new URLSearchParams(search).has('to');
}


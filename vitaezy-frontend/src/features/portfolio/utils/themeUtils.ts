/**
 * Utility functions for portfolio dynamic theming and color analysis.
 */

export function isColorDark(color?: string): boolean {
  if (!color) return false;
  const hex = color.replace('#', '').trim();
  if (hex.length === 3) {
    const c0 = hex.charAt(0);
    const c1 = hex.charAt(1);
    const c2 = hex.charAt(2);
    const r = parseInt(c0 + c0, 16);
    const g = parseInt(c1 + c1, 16);
    const b = parseInt(c2 + c2, 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 130;
  }
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 130;
  }
  return false;
}

/**
 * Sanitizes URLs to prevent XSS attacks (e.g. javascript: schemes).
 * Only allows http, https, mailto, tel protocols, and safe relative paths.
 */
export function sanitizeUrl(url?: string | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

import { Language } from './types';

/**
 * Picks the localized value for a field. Falls back to the other language if
 * the selected one is empty, then to a placeholder.
 */
export function L(
  valueEn: string | null | undefined,
  valueAm: string | null | undefined,
  lang: Language
): string {
  const val = lang === 'am' ? valueAm : valueEn;
  if (val && val.trim().length > 0) return val;
  const fallback = lang === 'am' ? valueEn : valueAm;
  return fallback && fallback.trim().length > 0 ? fallback : '';
}

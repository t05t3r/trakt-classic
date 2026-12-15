import { getIntlLocale } from '$lib/features/i18n/getIntlLocale.ts';
import type {
  AvailableLanguage,
  AvailableLocale,
} from '$lib/features/i18n/index.ts';

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(
  locale: AvailableLocale | AvailableLanguage,
): Intl.NumberFormat {
  const cached = formatterCache.get(locale);
  if (cached) return cached;

  const formatter = new Intl.NumberFormat(
    getIntlLocale(locale),
    {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    },
  );
  formatterCache.set(locale, formatter);

  return formatter;
}

export function toIMDBRating(
  rating: number,
  locale: AvailableLocale | AvailableLanguage,
): string {
  return getFormatter(locale).format(rating);
}

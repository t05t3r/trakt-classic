import { getIntlLocale } from '$lib/features/i18n/getIntlLocale.ts';
import type {
  AvailableLanguage,
  AvailableLocale,
} from '$lib/features/i18n/index.ts';

export function toGroupedNumber(
  value: number,
  locale: AvailableLocale | AvailableLanguage = 'en',
) {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    maximumFractionDigits: 0,
  }).format(value);
}

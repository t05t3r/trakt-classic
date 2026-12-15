import type {
  AvailableLanguage,
  AvailableLocale,
} from '$lib/features/i18n/index.ts';
import { toPercentage } from './toPercentage.ts';

export function toTraktRating(
  rating: number,
  locale: AvailableLocale | AvailableLanguage = 'en',
) {
  return toPercentage(rating, locale);
}

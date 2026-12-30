import * as m from '$lib/features/i18n/messages.ts';
import type { Locale } from '$lib/paraglide/runtime.js';
import { toGroupedNumber } from './toGroupedNumber.ts';

type WatchedItemCountProps = { watched: number; total: number };

export function toWatchedItemCount(
  { watched, total }: WatchedItemCountProps,
  locale: Locale = 'en',
): string {
  return m.text_lists_watched_count({
    watched: toGroupedNumber(watched, locale),
    count: toGroupedNumber(total, locale),
  }, { locale });
}

import * as m from '#lib/features/i18n/messages.ts';
import type { WatchedCount } from '#lib/models/WatchedCount.ts';
import type { Locale } from '#lib/paraglide/runtime.js';
import { toGroupedNumber } from './toGroupedNumber.ts';

export function toWatchedItemCount(
  { watched, total }: WatchedCount,
  locale: Locale = 'en',
): string {
  return m.text_lists_watched_count(
    {
      watched: toGroupedNumber(watched, locale),
      count: toGroupedNumber(total, locale),
    },
    { locale },
  );
}

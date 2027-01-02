import * as m from '$lib/features/i18n/messages.ts';
import type { DiscoverPeriod } from '$lib/requests/models/DiscoverPeriod.ts';

export const PERIOD_PHRASES: Readonly<Record<DiscoverPeriod, () => string>> = {
  daily: m.text_period_daily,
  weekly: m.text_period_weekly,
  monthly: m.text_period_monthly,
  all: m.text_period_all,
};

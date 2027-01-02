import * as m from '$lib/features/i18n/messages.ts';
import type { DiscoverPeriod } from '$lib/requests/models/DiscoverPeriod.ts';

export const PERIOD_LABELS: Readonly<Record<DiscoverPeriod, () => string>> = {
  daily: m.option_text_period_daily,
  weekly: m.option_text_period_weekly,
  monthly: m.option_text_period_monthly,
  all: m.option_text_period_all,
};

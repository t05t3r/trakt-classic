import * as m from '$lib/features/i18n/messages.ts';
import type { Locale } from '$lib/paraglide/runtime.js';
import { toHumanPatternDate } from '$lib/utils/formatting/date/toHumanPatternDate.ts';
import { differenceInYears } from 'date-fns/differenceInYears';

type ToLifeChipParams = {
  birthday: Date | Nil;
  deathDate: Date | Nil;
  today: Date;
};

export function toLifeChip(
  { birthday, deathDate, today }: ToLifeChipParams,
  locale: Locale = 'en',
): string | undefined {
  if (deathDate) {
    const date = toHumanPatternDate(deathDate, 'd MMM yyyy', locale);
    return m.tag_text_died({ date }, { locale });
  }

  if (!birthday) return undefined;

  return m.tag_text_age(
    { age: differenceInYears(today, birthday) },
    { locale },
  );
}

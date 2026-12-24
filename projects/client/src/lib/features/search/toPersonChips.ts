import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { toLifeChip } from '$lib/utils/formatting/string/toLifeChip.ts';
import { toTranslatedDepartment } from '$lib/utils/formatting/string/toTranslatedDepartment.ts';

export function toPersonChips(
  { birthday, deathDate, knownFor }: PersonSummary,
  today: Date,
): ReadonlyArray<string> {
  return [
    toLifeChip({ birthday, deathDate, today }),
    knownFor && toTranslatedDepartment(knownFor),
  ].filter((chip) => chip != null);
}

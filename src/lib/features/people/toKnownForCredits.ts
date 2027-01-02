import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { sortCredits } from './sortCredits.ts';

type KnownForCreditsParams = {
  credits: ReadonlyArray<PersonCredit>;
  // The keys of the titles the person is known for.
  knownFor: ReadonlyArray<string> | Nil;
};

// The credits on the known-for titles, the most voted first.
export function toKnownForCredits({
  credits,
  knownFor,
}: KnownForCreditsParams): ReadonlyArray<PersonCredit> {
  const known = new Set(knownFor);

  return sortCredits({
    credits: credits.filter(({ key }) => known.has(key)),
    sort: { by: 'votes', how: 'desc' },
  });
}

import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { dedupe } from '#lib/utils/array/dedupe.ts';
import type { CreditBook } from './toCreditBook.ts';
import { toKnownForCredits } from './toKnownForCredits.ts';
import { toRole } from './toRole.ts';

type KnownForTitlesParams = {
  book: CreditBook;
  // The keys of the titles the person is known for.
  knownFor: ReadonlyArray<string> | Nil;
};

export type KnownForTitle = Readonly<{
  key: string;
  media: PersonCredit['media'];
  role: string | undefined;
}>;

const MAX_TITLES = 6;

export function toKnownForTitles({
  book: { own, departments },
  knownFor,
}: KnownForTitlesParams): ReadonlyArray<KnownForTitle> {
  const credits = toKnownForCredits({
    credits: departments.flatMap((department) => department.credits),
    knownFor,
  });

  const toRoleOn = (title: string) => {
    const isOnTitle = ({ key }: PersonCredit) => key === title;
    const inOwn = own?.credits.find(isOnTitle);

    return toRole(inOwn ? [inOwn] : credits.filter(isOnTitle));
  };

  return dedupe(({ key }) => key, credits)
    .slice(0, MAX_TITLES)
    .map(({ key, media }) => ({ key, media, role: toRoleOn(key) }));
}

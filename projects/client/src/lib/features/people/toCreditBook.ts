import type {
  PersonCredit,
  PersonCredits,
} from '$lib/requests/models/PersonCredits.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { mergeDepartments, toDepartment } from './departments.ts';

export type CreditDepartment = Readonly<{
  value: string;
  label: string;
  credits: ReadonlyArray<PersonCredit>;
}>;

// The Department menu's order: the person's own, Acting, then the crew.
export type CreditBook = Readonly<{
  own: CreditDepartment | undefined;
  departments: ReadonlyArray<CreditDepartment>;
}>;

type CreditBookParams = {
  movies: PersonCredits;
  shows: PersonCredits;
  // The API's name of the Department the person is known for.
  department: string | Nil;
};

const ACTING = 'acting';

function joinCrews(
  movies: PersonCredits['crew'],
  shows: PersonCredits['crew'],
): PersonCredits['crew'] {
  return Object.fromEntries(
    Object.keys({ ...movies, ...shows }).map((
      name,
    ) => [name, [...(movies[name] ?? []), ...(shows[name] ?? [])]]),
  );
}

export function toCreditBook(
  { movies, shows, department }: CreditBookParams,
): CreditBook {
  const cast = [...movies.cast, ...shows.cast];
  const byRank = [
    ...(isEmpty(cast) ? [] : [{ name: ACTING, members: cast }]),
    ...mergeDepartments(joinCrews(movies.crew, shows.crew)),
  ].map(({ name, members }) => ({ ...toDepartment(name), credits: members }));

  const knownFor = department ? toDepartment(department).value : undefined;
  const own = byRank.find(({ value }) => value === knownFor) ?? byRank.at(0);

  return {
    own,
    departments: own ? [own, ...byRank.filter((each) => each !== own)] : [],
  };
}

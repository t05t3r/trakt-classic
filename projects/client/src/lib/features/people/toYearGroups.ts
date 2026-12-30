import type { PersonCredit } from '$lib/requests/models/PersonCredits.ts';

type YearGroup<T> = Readonly<{
  // Undefined for the credits with no year, TBA.
  year: number | undefined;
  credits: ReadonlyArray<T>;
  // The number of credits down to the group's last.
  end: number;
}>;

export function toYearGroups<T extends Pick<PersonCredit, 'media'>>(
  credits: ReadonlyArray<T>,
): ReadonlyArray<YearGroup<T>> {
  const byYear = Map.groupBy(credits, ({ media }) => media.year ?? undefined);

  return [...byYear].reduce<ReadonlyArray<YearGroup<T>>>(
    (groups, [year, group]) => [
      ...groups,
      { year, credits: group, end: (groups.at(-1)?.end ?? 0) + group.length },
    ],
    [],
  );
}

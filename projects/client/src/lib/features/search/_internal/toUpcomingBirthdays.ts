import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';

type ToUpcomingBirthdaysParams = {
  people: ReadonlyArray<PersonSummary>;
  today: Date;
  limit: number;
};

export function toUpcomingBirthdays(
  { people, today, limit }: ToUpcomingBirthdaysParams,
): ReadonlyArray<PersonSummary> {
  return people
    .flatMap((person) =>
      person.birthday ? [{ person, birthday: person.birthday }] : []
    )
    .filter(({ birthday }) =>
      birthday.getMonth() === today.getMonth() &&
      birthday.getDate() >= today.getDate()
    )
    .toSorted((a, b) => a.birthday.getDate() - b.birthday.getDate())
    .slice(0, limit)
    .map(({ person }) => person);
}

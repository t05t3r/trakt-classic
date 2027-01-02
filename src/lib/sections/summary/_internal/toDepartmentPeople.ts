import type { CrewPosition } from '#lib/requests/models/CrewPosition.ts';
import { toDepartment } from '#lib/features/people/departments.ts';
import type { MediaCrew } from '#lib/requests/models/MediaCrew.ts';
import type { PersonOrigin } from '#lib/requests/models/PersonOrigin.ts';
import type { StatsValue } from '#lib/sections/summary/StatsRow.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

export type DepartmentPeopleParams = {
  crew: MediaCrew['crew'];
  department: CrewPosition;
  origin: PersonOrigin;
};

type DepartmentPerson = {
  jobs: ReadonlyArray<string>;
  name: StatsValue;
};

export function toDepartmentPeople({
  crew,
  department,
  origin,
}: DepartmentPeopleParams): ReadonlyArray<DepartmentPerson> {
  const members = crew.find(({ name }) => name === department)?.members ?? [];
  const from = { ...origin, department: toDepartment(department).value };

  return members.map(({ key, name, jobs }) => ({
    jobs,
    name: { key, text: name, href: UrlBuilder.people(key, from) },
  }));
}

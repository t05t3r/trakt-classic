import { dedupe } from '$lib/utils/array/dedupe.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { toTranslatedDepartment } from '$lib/utils/formatting/string/toTranslatedDepartment.ts';

type Member = { key: string; jobs: ReadonlyArray<string> };

const CREATED_BY = 'created by';
const LEADING_NAMES = [CREATED_BY, 'directing', 'writing', 'production'];

const toTitleCase = (text: string) =>
  text.replace(/(^|[\s-])\p{L}/gu, (start) => start.toUpperCase());

const toValue = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function toDepartment(
  name: string,
): Readonly<{ value: string; label: string }> {
  return {
    value: toValue(name === 'creator' ? CREATED_BY : name),
    label: toTranslatedDepartment(name) ?? toTitleCase(name),
  };
}

function toRank(name: string): number {
  const rank = LEADING_NAMES.indexOf(name);
  return rank === -1 ? LEADING_NAMES.length : rank;
}

function compareNames(left: string, right: string): number {
  return toRank(left) - toRank(right) ||
    toDepartment(left).label.localeCompare(toDepartment(right).label);
}

// The API can list a person more than once in a Department, each time with other jobs.
function mergeMembers<T extends Member>(
  members: ReadonlyArray<T>,
): ReadonlyArray<T> {
  const byKey = Map.groupBy(members, ({ key }) => key);

  return dedupe(({ key }) => key, members).map((member) => ({
    ...member,
    jobs: dedupe(
      (job) => job,
      ...(byKey.get(member.key) ?? []).map(({ jobs }) => jobs),
    ),
  }));
}

// The API names both `creator` and `created by`, and both read Created By.
export function mergeDepartments<T extends Member>(
  { creator = [], [CREATED_BY]: createdBy = [], ...others }: Readonly<
    Record<string, ReadonlyArray<T>>
  >,
): ReadonlyArray<{ name: string; members: ReadonlyArray<T> }> {
  const crew = {
    ...others,
    [CREATED_BY]: [...createdBy, ...creator],
  };

  return Object.entries(crew)
    .filter(([, members]) => !isEmpty(members))
    .map(([name, members]) => ({ name, members: mergeMembers(members) }))
    .toSorted((left, right) => compareNames(left.name, right.name));
}

import type { StatsValue } from '$lib/sections/summary/StatsRow.ts';
import {
  type DepartmentPeopleParams,
  toDepartmentPeople,
} from './toDepartmentPeople.ts';

type PeopleOnJobParams = DepartmentPeopleParams & { job: string };

export function toPeopleOnJob(
  { job, ...params }: PeopleOnJobParams,
): ReadonlyArray<StatsValue> {
  return toDepartmentPeople(params)
    .filter(({ jobs }) => jobs.includes(job))
    .map(({ name }) => name);
}

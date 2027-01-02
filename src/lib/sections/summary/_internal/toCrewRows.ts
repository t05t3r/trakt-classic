import * as m from '#lib/features/i18n/messages.ts';
import type { StatsRow } from '#lib/sections/summary/StatsRow.ts';
import type { DepartmentPeopleParams } from './toDepartmentPeople.ts';
import { toPeopleOnJob } from './toPeopleOnJob.ts';
import { toWriterValues } from './toWriterValues.ts';

const DIRECTOR_JOB = 'Director';

export function toCrewRows(
  { crew, origin }: Omit<DepartmentPeopleParams, 'department'>,
): ReadonlyArray<StatsRow> {
  return [
    {
      key: 'director',
      label: m.header_director(),
      values: toPeopleOnJob({
        crew,
        department: 'directing',
        job: DIRECTOR_JOB,
        origin,
      }),
    },
    {
      key: 'writers',
      label: m.header_writers(),
      values: toWriterValues({ crew, origin }),
    },
  ];
}

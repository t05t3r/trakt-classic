import * as m from '#lib/features/i18n/messages.ts';
import type { StatsValue } from '#lib/sections/summary/StatsRow.ts';
import {
  type DepartmentPeopleParams,
  toDepartmentPeople,
} from './toDepartmentPeople.ts';

const WRITER_JOB = 'Writer';

export function toWriterValues(
  { crew, origin }: Omit<DepartmentPeopleParams, 'department'>,
): ReadonlyArray<StatsValue> {
  return toDepartmentPeople({ crew, department: 'writing', origin })
    .map(({ jobs, name }) => {
      const otherJobs = jobs
        .filter((job) => job !== WRITER_JOB)
        .map((job) => job.toLowerCase());
      if (otherJobs.length === 0) return name;

      const alt = m.text_stats_writer_jobs({
        jobs: otherJobs.join(m.text_stats_value_separator()),
      });
      return { ...name, alt };
    });
}

import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import type { MediaCrew } from '#lib/requests/models/MediaCrew.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { DEPARTMENTS } from '#mocks/data/people/DEPARTMENTS.ts';

type CrewGroupMock = {
  crew: MediaCrew['crew'];
  // The Department's name in the answer.
  department: keyof typeof DEPARTMENTS;
  // A member's role each, in the answer's order.
  roles: ReadonlyArray<string>;
};

export function crewGroup(
  { crew, department, roles }: CrewGroupMock,
): PeopleGroup {
  const { members } = assertDefined(
    crew.find(({ name }) => name === department),
    `No ${department} in the crew`,
  );

  return {
    kind: 'crew',
    ...DEPARTMENTS[department],
    members: roles.map((role, index) => {
      const { key, name, headshot } = assertDefined(
        members.at(index),
        `No member for the role ${role}`,
      );
      return { key, name, headshot, role };
    }),
  };
}

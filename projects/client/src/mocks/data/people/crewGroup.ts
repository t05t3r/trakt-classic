import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';

type CrewGroupMock = Pick<PeopleGroup, 'value' | 'label'> & {
  crew: MediaCrew['crew'];
  // The Department's name in the answer.
  department: string;
  // A member's role each, in the answer's order.
  roles: ReadonlyArray<string>;
};

export function crewGroup(
  { crew, department, value, label, roles }: CrewGroupMock,
): PeopleGroup {
  const { members } = assertDefined(
    crew.find(({ name }) => name === department),
    `No ${department} in the crew`,
  );

  return {
    kind: 'crew',
    value,
    label,
    members: roles.map((role, index) => {
      const { key, name, headshot } = assertDefined(
        members.at(index),
        `No member for the role ${role}`,
      );
      return { key, name, headshot, role };
    }),
  };
}

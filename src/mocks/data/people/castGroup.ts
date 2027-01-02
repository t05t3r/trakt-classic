import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import type { CastMember } from '#lib/requests/models/MediaCrew.ts';

type CastGroupMock = Pick<PeopleGroup, 'value' | 'label'> & {
  members: ReadonlyArray<CastMember>;
};

export const castGroup = (
  { value, label, members }: CastGroupMock,
): PeopleGroup => ({
  kind: 'cast',
  value,
  label,
  members: members.map(({ characterName, characters: _, ...member }) => ({
    ...member,
    role: characterName,
  })),
});

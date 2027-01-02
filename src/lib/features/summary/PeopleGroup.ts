import type { CrewMember } from '$lib/requests/models/MediaCrew.ts';

export type TitlePerson = Readonly<{
  key: string;
  name: string;
  headshot: CrewMember['headshot'];
  // The character, or the jobs joined.
  role: string;
  episodeCount?: number;
}>;

export type PeopleGroup = Readonly<{
  kind: 'cast' | 'crew';
  value: string;
  label: string;
  members: ReadonlyArray<TitlePerson>;
}>;

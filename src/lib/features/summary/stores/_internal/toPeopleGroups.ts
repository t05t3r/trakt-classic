import * as m from '#lib/features/i18n/messages.ts';
import { toDepartment } from '#lib/features/people/departments.ts';
import type {
  PeopleGroup,
  TitlePerson,
} from '#lib/features/summary/PeopleGroup.ts';
import type {
  CastMember,
  CrewMember,
  MediaCrew,
} from '#lib/requests/models/MediaCrew.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';

type TitleType = TitleAddress['type'];

type CastName = { value: string; label: () => string };

const SEASON_REGULARS: CastName = {
  value: 'season-regulars',
  label: m.text_cast_tab_regulars_season,
};

const GUEST_STARS: CastName = {
  value: 'guest-stars',
  label: m.text_cast_tab_guest_stars,
};

const CAST_NAMES: Readonly<Record<TitleType, CastName>> = {
  movie: { value: 'cast', label: m.text_cast_tab_cast },
  show: { value: 'series-regulars', label: m.text_cast_tab_regulars_series },
  season: SEASON_REGULARS,
  episode: SEASON_REGULARS,
};

const toCastPerson = (
  type: TitleType,
  { key, name, headshot, characterName, episodeCount }: CastMember,
): TitlePerson => ({
  key,
  name,
  headshot,
  role: characterName,
  // Classic leaves an episode's cast without an episode count.
  ...(type === 'episode' || episodeCount === undefined ? {} : { episodeCount }),
});

const toCrewPerson = (
  { key, name, headshot, jobs }: CrewMember,
): TitlePerson => ({ key, name, headshot, role: jobs.join(', ') });

export function toPeopleGroups(
  type: TitleType,
  { cast, guestStars, crew }: MediaCrew,
): ReadonlyArray<PeopleGroup> {
  const toCastGroup = (
    { value, label }: CastName,
    members: ReadonlyArray<CastMember>,
  ): PeopleGroup => ({
    kind: 'cast',
    value,
    label: label(),
    members: members.map((member) => toCastPerson(type, member)),
  });

  return [
    toCastGroup(CAST_NAMES[type], cast),
    ...(type === 'movie' ? [] : [toCastGroup(GUEST_STARS, guestStars)]),
    ...crew.map(({ name, members }): PeopleGroup => ({
      kind: 'crew',
      ...toDepartment(name),
      members: members.map(toCrewPerson),
    })),
  ];
}

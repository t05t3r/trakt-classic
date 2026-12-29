import type { CastMember } from '$lib/requests/models/MediaCrew.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';

const uncounted = (
  { episodeCount: _, ...member }: CastMember,
): CastMember => member;

// An episode's groups leave out the episode counts its people carry.
export const SILO_EPISODE_CAST_GROUPS = [
  {
    key: 'seasonRegulars',
    members: EpisodeSiloPeopleMappedMock.cast.map(uncounted),
  },
  {
    key: 'guest',
    members: EpisodeSiloPeopleMappedMock.guestStars.map(uncounted),
  },
] as const;

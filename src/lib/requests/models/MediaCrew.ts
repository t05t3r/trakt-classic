import { z } from 'zod';
import { ImageUrlsSchema } from './ImageUrlsSchema.ts';

const baseSchema = z.object({
  name: z.string(),
  key: z.string(),
  episodeCount: z.number().optional(),
  headshot: z.object({
    url: ImageUrlsSchema,
  }),
});

const CrewMemberSchema = baseSchema.extend({
  jobs: z.array(z.string()),
});
export type CrewMember = z.infer<typeof CrewMemberSchema>;

const CastMemberSchema = baseSchema.extend({
  characterName: z.string(),
  characters: z.array(z.string()).optional(),
});
export type CastMember = z.infer<typeof CastMemberSchema>;

export const MediaCrewSchema = z.object({
  cast: z.array(CastMemberSchema),
  guestStars: z.array(CastMemberSchema),
  crew: z
    .array(
      z.object({
        name: z.string(),
        members: z.array(CrewMemberSchema).readonly(),
      }),
    )
    .readonly(),
});
export type MediaCrew = z.infer<typeof MediaCrewSchema>;

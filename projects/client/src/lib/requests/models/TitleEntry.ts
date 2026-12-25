import { z } from 'zod';
import { EpisodeEntrySchema } from './EpisodeEntry.ts';
import { MovieEntrySchema } from './MovieEntry.ts';
import { SeasonSchema } from './Season.ts';
import { ShowEntrySchema } from './ShowEntry.ts';

export const TitleEntrySchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('movie'),
    entry: MovieEntrySchema,
  }),
  z.object({
    type: z.literal('show'),
    entry: ShowEntrySchema,
  }),
  z.object({
    type: z.literal('episode'),
    entry: z.object({
      episode: EpisodeEntrySchema,
      show: ShowEntrySchema,
    }),
  }),
  z.object({
    type: z.literal('season'),
    entry: z.object({
      season: SeasonSchema,
      show: ShowEntrySchema,
    }),
  }),
]);

export type TitleEntry = z.infer<typeof TitleEntrySchema>;

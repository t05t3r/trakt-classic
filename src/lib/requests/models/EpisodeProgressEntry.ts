import { z } from 'zod';
import { EpisodeEntrySchema } from './EpisodeEntry.ts';

export const EpisodeProgressEntrySchema = EpisodeEntrySchema.extend({
  total: z.number(),
  completed: z.number(),
  minutesLeft: z.number(),
});
export type EpisodeProgressEntry = z.infer<typeof EpisodeProgressEntrySchema>;

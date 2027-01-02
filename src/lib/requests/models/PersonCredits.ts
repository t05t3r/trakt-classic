import { z } from 'zod';
import { MovieEntrySchema } from './MovieEntry.ts';
import { ShowEntrySchema } from './ShowEntry.ts';

const PersonCreditSchema = z.object({
  // The title's own key, such as `movie-1`.
  key: z.string(),
  media: z.union([MovieEntrySchema, ShowEntrySchema]),
  characters: z.array(z.string()),
  jobs: z.array(z.string()),
  episodeCount: z.number().optional(),
});
export type PersonCredit = z.infer<typeof PersonCreditSchema>;

// The crew by Department, under the API's name of each.
export const PersonCreditsSchema = z.object({
  cast: z.array(PersonCreditSchema),
  crew: z.record(z.string(), z.array(PersonCreditSchema)),
});
export type PersonCredits = z.infer<typeof PersonCreditsSchema>;

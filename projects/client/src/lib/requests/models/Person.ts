import { z } from 'zod';
import { HttpsUrlSchema } from './HttpsUrlSchema.ts';
import { ImageUrlsSchema } from './ImageUrlsSchema.ts';
import { PersonSummarySchema } from './PersonSummary.ts';

export const PersonSchema = PersonSummarySchema.omit({
  knownFor: true,
  socialMedia: true,
}).extend({
  // The API's own text, since it can name a Department our models lack.
  department: z.string().nullish(),
  gender: z.string().nullish(),
  birthplace: z.string().nullish(),
  homepage: HttpsUrlSchema.nullish(),
  tmdbId: z.number().nullish(),
  fanart: z.object({
    url: ImageUrlsSchema,
  }),
  social: z.object({
    wikipedia: z.object({
      page: z.string(),
      language: z.string().nullish(),
    }).nullable(),
    instagram: z.string().nullish(),
    wikidata: z.string().nullish(),
  }),
});

export type Person = z.infer<typeof PersonSchema>;

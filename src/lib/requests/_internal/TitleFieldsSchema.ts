import { z } from 'zod';

// The fields both a movie and a show map from.
export const TitleFieldsSchema = z.object({
  title: z.string(),
  year: z.number().nullish(),
  ids: z.object({
    trakt: z.number(),
    slug: z.string(),
    imdb: z.string().nullish(),
    tmdb: z.number().nullish(),
    plex: z.object({ slug: z.string().nullish() }).nullish(),
  }),
  images: z
    .object({
      fanart: z.array(z.string()),
      poster: z.array(z.string()),
      logo: z.array(z.string()),
      thumb: z.array(z.string()),
    })
    .nullish(),
  tagline: z.string().nullish(),
  overview: z.string().nullish(),
  runtime: z.number().nullish(),
  country: z.string().nullish(),
  status: z.string().nullish(),
  rating: z.number().nullish(),
  votes: z.number().nullish(),
  trailer: z.string().nullish(),
  homepage: z.string().nullish(),
  updated_at: z.string().nullish(),
  languages: z.array(z.string()).nullish(),
  genres: z.array(z.string()).nullish(),
  certification: z.string().nullish(),
  original_title: z.string().nullish(),
  colors: z.object({ poster: z.array(z.string()).nullish() }).nullish(),
});

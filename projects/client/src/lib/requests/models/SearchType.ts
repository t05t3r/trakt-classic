import { z } from 'zod';

export const SearchTypeSchema = z.enum([
  'media',
  'shows',
  'movies',
  'people',
  'lists',
]);

export type SearchType = z.infer<typeof SearchTypeSchema>;

export type MediaSearchType = Extract<SearchType, 'media' | 'shows' | 'movies'>;

// Shows & Movies, the default type, has the bare path and no segment.
export const SearchTypeSegmentSchema = SearchTypeSchema.exclude(['media']);

export type SearchTypeSegment = z.infer<typeof SearchTypeSegmentSchema>;

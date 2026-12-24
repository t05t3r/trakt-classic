import { z } from 'zod';

export const TitleListsTypeSchema = z.enum([
  'all',
  'official',
  'personal',
  'me',
]);

export type TitleListsType = z.infer<typeof TitleListsTypeSchema>;

// Mine, the viewer's own Lists that hold the title, is no API type.
export const ApiListsTypeSchema = TitleListsTypeSchema.exclude(['me']);

export type ApiListsType = z.infer<typeof ApiListsTypeSchema>;

// Personal, the default type, has the bare path and no segment.
export const TitleListsSegmentSchema = TitleListsTypeSchema.exclude([
  'personal',
]);

export type TitleListsSegment = z.infer<typeof TitleListsSegmentSchema>;

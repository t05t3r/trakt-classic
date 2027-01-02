import { z } from 'zod';
import { TitleEntrySchema } from './TitleEntry.ts';

export const ListItemSchema = TitleEntrySchema.and(
  z.object({
    id: z.number(),
    key: z.string(),
    rank: z.number(),
    notes: z.string().nullish(),
    listedAt: z.date(),
  }),
);

export type ListItem = z.infer<typeof ListItemSchema>;

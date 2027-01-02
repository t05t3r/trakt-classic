import { z } from 'zod';
import { ShowEntrySchema } from './ShowEntry.ts';

const BaseProgressEntrySchema = z.object({
  key: z.string(),
  show: ShowEntrySchema,
});

export const DroppedProgressEntrySchema = BaseProgressEntrySchema.extend({
  type: z.literal('dropped'),
  hiddenAt: z.date(),
});

export type DroppedProgressEntry = z.infer<typeof DroppedProgressEntrySchema>;

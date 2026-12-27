import type { reactionsSchema } from '@trakt/api';
import type { z } from 'zod';

export type ReactionType = z.infer<typeof reactionsSchema>;

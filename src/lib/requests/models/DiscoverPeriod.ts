import type { MediaType } from '#lib/requests/models/MediaType.ts';
import { z } from 'zod';

export const DiscoverPeriodSchema = z.enum(['daily', 'weekly', 'monthly', 'all']);

export type DiscoverPeriod = z.infer<typeof DiscoverPeriodSchema>;

export type DiscoverPeriodParams = { period: DiscoverPeriod };

export type DiscoverView =
  | {
      type: MediaType;
      kind: 'trending' | 'popular' | 'anticipated';
    }
  | { type: MediaType; kind: 'recommendations' }
  | {
      type: MediaType;
      kind: 'watched' | 'favorited';
      period: DiscoverPeriod;
    }
  | { type: 'movie'; kind: 'boxoffice' };

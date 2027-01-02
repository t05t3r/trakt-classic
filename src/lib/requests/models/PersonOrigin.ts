import type { MediaType } from './MediaType.ts';

// The title a link to a person starts from: a season's or an episode's is its show.
export type PersonOrigin = Readonly<{ type: MediaType; id: number }>;

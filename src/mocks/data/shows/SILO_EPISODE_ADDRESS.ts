import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';

export const SILO_EPISODE_ADDRESS = {
  type: 'episode',
  ...SILO_EPISODE_PARAMS,
} satisfies TitleAddress;

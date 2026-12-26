import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';

export const SILO_SEASON_ADDRESS = {
  type: 'season',
  ...SILO_SEASON_PARAMS,
} satisfies TitleAddress;

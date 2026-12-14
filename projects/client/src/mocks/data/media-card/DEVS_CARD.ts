import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';

export const DEVS_CARD = {
  card: toMediaCard({ type: 'show', show: ShowDevsMappedMock }),
};

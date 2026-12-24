import type { EpisodeParams } from '$lib/features/summary/stores/useEpisode.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';

export type EpisodeListsPageProps = EpisodeParams & { type: TitleListsType };

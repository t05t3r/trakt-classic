import type { SeasonParams } from '$lib/features/summary/stores/useSeason.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';

export type SeasonListsPageProps = SeasonParams & { type: TitleListsType };

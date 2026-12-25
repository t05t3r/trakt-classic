import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import { applyEye } from '$lib/features/filters/applyEye.ts';
import type { EyeJudge } from '$lib/features/filters/stores/useEyeJudge.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { toClientPage } from '$lib/features/paging/toClientPage.ts';
import type {
  CardedProgressEntry,
  ProgressReading,
} from '$lib/features/progress/ProgressReading.ts';
import { sumProgressStats } from '$lib/features/progress/sumProgressStats.ts';
import { toKnownFigure } from '$lib/features/query/toKnownFigure.ts';
import { toKnownDate } from '$lib/utils/date/toKnownDate.ts';
import { PROGRESS_PAGE_SIZE } from '$lib/utils/PROGRESS_PAGE_SIZE.ts';

type ToProgressReadingParams = {
  status: SectionStatus<ReadonlyArray<CardedProgressEntry>>;
  judge: NeverEmptyStatus<EyeJudge<CardedProgressEntry>>;
  page: number;
};

export function toProgressReading(
  { status, judge, page }: ToProgressReadingParams,
): ProgressReading {
  const { status: eyed, isEmptiedByHide } = applyEye({ status, judge });
  const reading = toClientPage({
    status: eyed,
    page,
    pageSize: PROGRESS_PAGE_SIZE,
    toRow: ({ item: { entry, card }, isFaded }) => ({
      entry,
      card,
      isFaded,
      // A drop with no date comes back as the far-future sentinel, which no row shows.
      droppedAt: toKnownDate(entry.hiddenAt),
    }),
    toCover: ({ item: { entry: { show } } }) =>
      toListItemCover({ type: 'show', show }),
  });

  return {
    ...reading,
    isEmptiedByHide,
    stats: toKnownFigure(
      eyed,
      (rows) => sumProgressStats(rows.map(({ item }) => item.entry)),
    ),
  };
}

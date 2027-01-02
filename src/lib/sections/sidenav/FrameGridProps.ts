import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { PosterGridProps } from '$lib/components/media/PosterGridProps.ts';
import type { PrevNextNavProps } from '$lib/components/pagination/PrevNextNavProps.ts';

export type FrameGridProps<T> =
  & {
    status: SectionStatus<ReadonlyArray<T>>;
    // The empty box's text.
    emptyText: string;
    // The grid's trailing cell, or below the empty box when one of them has a link;
    // a list with no pages omits them.
    steps?: PrevNextNavProps;
  }
  & Pick<PosterGridProps<T>, 'key' | 'item' | 'art' | 'hasHeroPair'>;

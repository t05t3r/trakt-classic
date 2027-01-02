import type { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { PrevNextNavProps } from '#lib/components/pagination/PrevNextNavProps.ts';
import type { SearchResultsReading } from '#lib/features/search/stores/useSearchResults.ts';

export type SearchResultsProps = {
  // A page's reading, or its kind alone until it lands.
  results:
    | SearchResultsReading
    | {
        kind: SearchResultsReading['kind'];
        status: typeof LOADING_STATUS;
      };
  steps: PrevNextNavProps;
  // The empty box's text.
  emptyText: string;
};

import type { ResolvedPathname } from '$app/types';
import * as m from '#lib/features/i18n/messages.ts';
import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';
import type { PrevNextNavProps } from './PrevNextNavProps.ts';

type PageStepsParams = {
  // The total is undefined until a read has given it.
  pages: Readonly<{ current: number; total: number | undefined }>;
  hrefOf: (page: number) => ResolvedPathname;
};

// The steps to the pages either side, a side with no page keeping its label.
export function toPageSteps({
  pages: { current, total },
  hrefOf,
}: PageStepsParams): PrevNextNavProps {
  return {
    prev: {
      href: current > FIRST_PAGE ? hrefOf(current - 1) : null,
      label: m.button_label_previous_page(),
    },
    next: {
      href: total !== undefined && current < total ? hrefOf(current + 1) : null,
      label: m.button_label_next_page(),
    },
  };
}

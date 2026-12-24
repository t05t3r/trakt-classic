import type { CountStatProps } from '$lib/components/stats/CountStatProps.ts';
import type { CountUnit } from '$lib/utils/formatting/number/countText.ts';
import type { Icon } from '@tabler/icons-svelte';

export type ItemCountStatProps =
  & {
    // Blank while it is undefined.
    itemCount: number | undefined;
    unit?: CountUnit;
    icon?: Icon;
  }
  & Pick<
    CountStatProps,
    | 'labelShown'
    | 'size'
    | 'hint'
    | 'onToggle'
    | 'pressed'
    | 'busy'
    | 'isInert'
  >;

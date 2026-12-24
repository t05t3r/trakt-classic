import type { CountStatProps } from '$lib/components/stats/CountStatProps.ts';
import type { CountUnit } from '$lib/utils/formatting/number/countText.ts';
import type { Icon } from '@tabler/icons-svelte';

export type ItemCountStatProps = {
  // Blank while it is undefined.
  itemCount: number | undefined;
  labelShown?: CountStatProps['labelShown'];
  unit?: CountUnit;
  icon?: Icon;
  size?: CountStatProps['size'];
  hint?: CountStatProps['hint'];
  onToggle?: CountStatProps['onToggle'];
  pressed?: CountStatProps['pressed'];
  busy?: CountStatProps['busy'];
  isInert?: CountStatProps['isInert'];
};

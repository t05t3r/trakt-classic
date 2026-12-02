import type { CountStatProps } from '$lib/components/stats/CountStatProps.ts';
import type { CountUnit } from '$lib/utils/formatting/number/countText.ts';
import type { Icon } from '@tabler/icons-svelte';

export type ItemCountStatProps = {
  itemCount: number;
  wideLabel?: boolean;
  unit?: CountUnit;
  icon?: Icon;
  size?: CountStatProps['size'];
};

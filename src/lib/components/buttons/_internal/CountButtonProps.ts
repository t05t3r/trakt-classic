import type { ToggleState } from '#lib/components/buttons/toToggleProps.ts';
import type { CountUnit } from '#lib/utils/formatting/number/countText.ts';
import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

// With neither, the count leads nowhere and takes no focus.
type CountButtonPress =
  | { href?: ResolvedPathname; toggle?: never }
  // `hint` says what a press does, as the tooltip's first line, over the full number.
  | { toggle?: ToggleState & { hint: string }; href?: never };

export type CountButtonProps = CountButtonPress & {
  glyph: Snippet;
  // Undefined while it loads, which leaves it blank; null once it failed, which draws a dash.
  count: number | null | undefined;
  unit: CountUnit;
  // Names the count while it has no figure.
  label: string;
  // Shows the unit's word after the figure, where the nearest size container has room for it.
  hasWord?: boolean;
};

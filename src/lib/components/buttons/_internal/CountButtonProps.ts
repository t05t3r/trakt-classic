import type { CountUnit } from '#lib/utils/formatting/number/countText.ts';
import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

export type CountButtonProps = {
  glyph: Snippet;
  // Undefined while it loads, which leaves it blank; null once it failed, which draws a dash.
  count: number | null | undefined;
  unit: CountUnit;
  // Names the count while it has no figure.
  label: string;
  // With none, the count leads nowhere and takes no focus.
  href?: ResolvedPathname;
};

import type { Snippet } from 'svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

// A hidden label leaves the glyph alone in the box, so it needs one; a screen reader still reads it.
type HideableLabel =
  | { glyph: Snippet; isLabelHiddenOnPhone?: boolean }
  | { glyph?: Snippet; isLabelHiddenOnPhone?: false };

export type BorderedButtonProps =
  & SharedButtonProps
  & HideableLabel
  & { glyphColor?: 'count' | 'help' };

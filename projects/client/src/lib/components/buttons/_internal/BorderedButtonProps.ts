import type { Snippet } from 'svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

// A hidden label leaves the glyph alone in the box, so it needs one; a screen reader still reads it.
type HideableLabel =
  | { glyph: Snippet; isLabelHiddenOnPhone?: boolean }
  | { glyph?: Snippet; isLabelHiddenOnPhone?: false };

export type BorderedButtonProps =
  & SharedButtonProps
  & HideableLabel
  & {
    // Where the name must say more than the text it draws.
    accessibleName?: string;
    // `'own'` lights the button for a mark the viewer gave, `'spoiler'` while it marks one.
    look?: 'own' | 'spoiler';
    glyphColor?: 'count' | 'help' | 'tertiary';
    // A formatted count before the label, as in '2 replies'. It stays on a phone.
    figure?: string;
    // Marks a button that opens something, and turns up while it is open.
    hasCaret?: boolean;
  };

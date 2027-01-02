import type { ToggleState } from '#lib/components/buttons/toToggleProps.ts';
import type { Icon } from '@tabler/icons-svelte';
import type { Snippet } from 'svelte';

type CountStatGlyph =
  | { icon: Icon; glyph?: never }
  // Drawn by the caller, given the class that sizes and colours a glyph.
  | { glyph: Snippet<[string]>; icon?: never };

// With `onToggle`, the stat is a toggle button, named by its value and label.
export type CountStatProps = CountStatGlyph &
  Partial<ToggleState> & {
    // A formatted number, or a snippet for a value that renders itself.
    value: string | Snippet;
    // Read in place of the glyph, and shown as the tooltip.
    label: string;
    // `lg` draws the larger glyph a list toolbar's stats take.
    size?: 'lg';
    // The tooltip's dimmer line under the label.
    underCount?: string;
    // `row` shows the label beside the value, as words of a line.
    variant?: 'row';
    // The tooltip in place of the label; a row stat shows a tooltip only with one.
    hint?: string | Snippet;
  };

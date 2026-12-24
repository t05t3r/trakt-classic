import type { Icon } from '@tabler/icons-svelte';
import type { Snippet } from 'svelte';

type CountStatGlyph =
  | { icon: Icon; glyph?: never }
  // Drawn by the caller, given the class that sizes and colours a glyph.
  | { glyph: Snippet<[string]>; icon?: never };

export type CountStatProps = CountStatGlyph & {
  // A formatted number, or a snippet for a value that renders itself.
  value: string | Snippet;
  // Read in place of the glyph, and shown as the tooltip.
  label: string;
  // `lg` draws the larger glyph a list toolbar's stats take.
  size?: 'lg';
  // The tooltip's dimmer line under the label.
  underCount?: string;
  // Shows the label beside the value above 991px, from 768px or at every
  // width; unset, at every width on a row and otherwise only as the tooltip.
  labelShown?: 'wide' | 'tablet' | 'always';
  // `row` reads the label as words of a line.
  variant?: 'row';
  // The tooltip in place of the label; a row stat shows a tooltip only with one.
  hint?: string | Snippet;
  // Makes the stat a toggle button, named by its value and label.
  onToggle?: () => void;
  // The toggle's state.
  pressed?: boolean;
  // A toggle's write runs: a spinner stands in for the glyph.
  busy?: boolean;
  // Ignores presses but keeps its look, as while the toggle's state loads.
  isInert?: boolean;
};

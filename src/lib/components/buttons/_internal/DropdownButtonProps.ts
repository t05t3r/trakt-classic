import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';

type DropdownButtonFrame =
  & {
    // Off its default, so its text and caret light up; a count keeps its colours.
    selected?: boolean;
    // Drawn in the glyph column its menu's rows draw theirs in.
    glyph?: Snippet;
    // Fades while its menu's `isInert` ignores input.
    isInert?: boolean;
    children: Snippet;
  }
  & Omit<
    HTMLButtonAttributes,
    'class' | 'aria-label' | 'type' | 'prefix' | 'children'
  >;

type DropdownButtonLook =
  // The boxed menu button. Its text names it, so it takes no label.
  | {
    variant?: 'default';
    label?: never;
    // Its colon included, as in 'Sort:'.
    prefix?: string;
    count?: number;
  }
  // `icon` is a glyph at the control icon size and caret, whose box hangs past them,
  // `title` a bare label in the font of the heading line it sits on, which wraps,
  // `field` the box of a form's field, as wide as its place.
  | {
    variant: 'icon' | 'title' | 'field';
    // The accessible name: it carries the context and contains the visible text.
    label: string;
    prefix?: never;
    count?: never;
  };

export type DropdownButtonProps = DropdownButtonFrame & DropdownButtonLook;

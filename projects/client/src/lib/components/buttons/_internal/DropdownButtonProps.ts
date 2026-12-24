import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';

export type DropdownButtonProps =
  & {
    // The accessible name: it carries the context and contains the visible text.
    label: string;
    selected?: boolean;
    // 'accent' takes the accent colour while selected, for a control that holds an active filter.
    selectedTint?: 'selected' | 'accent';
    // `default` is the boxed menu button, `icon` a bare glyph at the control icon size and caret,
    // `title` a bare label in the font of the heading line it sits on, which wraps.
    variant?: 'default' | 'icon' | 'title';
    // `heading` takes the family of the heading the button sits in.
    font?: 'body' | 'heading';
    // Drawn in the glyph column its menu's rows draw theirs in.
    glyph?: Snippet;
    children: Snippet;
  }
  & Omit<HTMLButtonAttributes, 'class' | 'aria-label' | 'type' | 'children'>;

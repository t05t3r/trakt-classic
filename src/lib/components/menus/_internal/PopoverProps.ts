import type { TriggerSnippet } from '#lib/components/menus/TriggerSnippet.ts';
import type { Snippet } from 'svelte';

type PopoverBaseProps = {
  label: string;
  children: Snippet;
  side?: 'top' | 'bottom';
  // Left out, it stands centred on its trigger or anchor.
  align?: 'start' | 'end';
  // Aligned to the end, the panel stops short of its trigger's end by that trigger's padding.
  isEndInset?: boolean;
  // `'flush'` gives the content the whole box, at its full width.
  variant?: 'default' | 'flush';
  // A CSS length in place of the shared `--popover-width`; the panel is portalled, so a parent's value never reaches it.
  width?: string;
  open?: boolean;
};

export type PopoverProps =
  & PopoverBaseProps
  & (
    // The panel sits on the anchor, or on the trigger without one; the focus goes back to the trigger.
    | { trigger: TriggerSnippet; anchor?: HTMLElement | Nil }
    // Opened by its parent, it sits on the anchor and gives it back the focus.
    | { anchor: HTMLElement | Nil; trigger?: never }
  );

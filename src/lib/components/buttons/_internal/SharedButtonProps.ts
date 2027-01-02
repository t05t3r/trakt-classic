import type { HTMLButtonAttributes } from 'svelte/elements';

export type SharedButtonProps =
  & {
    label: string;
    // Ignores input and dims: a string is the reason, shown in a tooltip and at the end of its name.
    blocked?: boolean | string;
  }
  // The open tooltip takes `aria-describedby`, and removes it on its close.
  & Omit<
    HTMLButtonAttributes,
    | 'class'
    | 'aria-label'
    | 'aria-describedby'
    | 'type'
    | 'disabled'
    | 'children'
    // A hover hint is a tooltip of the app's own.
    | 'title'
  >;

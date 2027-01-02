import type { HTMLInputAttributes } from 'svelte/elements';

// The caller names it, with a label or an `aria-label`.
export type FilterFieldProps =
  & {
    // Bindable: the text in the field.
    value?: string;
    // Bindable: the input itself, for a caller that moves the focus to it.
    input?: HTMLInputElement;
  }
  & Omit<HTMLInputAttributes, 'class' | 'type' | 'value'>;

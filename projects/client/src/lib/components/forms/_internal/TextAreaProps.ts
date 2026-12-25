import type { HTMLTextareaAttributes } from 'svelte/elements';

export type TextAreaProps =
  & {
    label: string;
    value: string;
  }
  & Omit<HTMLTextareaAttributes, 'class' | 'aria-label' | 'rows' | 'value'>;

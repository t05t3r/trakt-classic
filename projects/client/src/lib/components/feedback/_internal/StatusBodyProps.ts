import type { Snippet } from 'svelte';
import type { SectionErrorProps } from '../SectionErrorProps.ts';
import type { StatusFrameProps } from '../StatusFrameProps.ts';

export type StatusBodyProps<T> =
  & Omit<StatusFrameProps<T>, 'hasSpinner' | 'hasMargin'>
  & Pick<SectionErrorProps, 'fallback'>
  & {
    // Rendered while the status loads; nothing renders without it.
    pending?: Snippet;
  };

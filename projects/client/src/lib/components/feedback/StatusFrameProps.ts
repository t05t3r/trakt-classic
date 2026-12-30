import type { Snippet } from 'svelte';
import type { SectionStatus } from './SectionStatus.ts';

export type StatusFrameProps<T> = {
  status: SectionStatus<T>;
  // Rendered when the status holds nothing.
  empty: Snippet;
  children: Snippet<[T]>;
  // The id of what describes the retry.
  describedBy?: string;
  // Off when the caller shows the loading elsewhere; the frame still reads busy.
  hasSpinner?: boolean;
  // Sets the frame apart from what is around it until the status is ready.
  hasMargin?: boolean;
  // Takes the focus a pressed retry drops; the frame does when omitted.
  fallback?: HTMLElement;
};

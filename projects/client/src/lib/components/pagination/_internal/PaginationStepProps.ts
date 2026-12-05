import type { Snippet } from 'svelte';

export type PaginationStepProps = {
  href: string | null;
  class: string;
  // Names the step only when its content is an icon alone.
  label?: string;
  children: Snippet;
};

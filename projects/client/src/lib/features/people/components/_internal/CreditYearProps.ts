import type { Snippet } from 'svelte';

export type CreditYearProps = {
  // Undefined for the credits with no year.
  year: number | undefined;
  count: number;
  children: Snippet;
};

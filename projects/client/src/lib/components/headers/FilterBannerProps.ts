import type { Snippet } from 'svelte';

export type FilterBannerProps = {
  // The caption that says what the page is narrowed to, shown uppercase.
  line: string;
  // Unset while the filter's subject loads, or when it has no name to give.
  name?: string;
  // The X's tooltip and accessible name.
  clearLabel: string;
  onClear: () => void;
  // Before the text.
  image?: Snippet;
  // Between the line and the name.
  above?: Snippet;
  // On the name's line, after it; shown only with the name.
  after?: Snippet;
  // Under the name.
  below?: Snippet;
};

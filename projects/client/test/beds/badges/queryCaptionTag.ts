import { screen } from '@testing-library/svelte';

export function queryCaptionTag(text: string): HTMLElement | null {
  return screen.queryByText(text, { selector: '.trakt-caption-tag' });
}

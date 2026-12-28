import { screen } from '@testing-library/svelte';

const levelOf = (heading: HTMLElement) => Number(heading.localName.slice(1));

// The text of each heading more than one level below the one before it, the first counted from the page's top.
export function skippedHeadings(): ReadonlyArray<string | undefined> {
  const headings = screen.getAllByRole('heading');

  return headings
    .filter((heading, index) => {
      const before = headings.slice(0, index).at(-1);

      return levelOf(heading) > (before ? levelOf(before) : 0) + 1;
    })
    .map((heading) => heading.textContent?.trim());
}

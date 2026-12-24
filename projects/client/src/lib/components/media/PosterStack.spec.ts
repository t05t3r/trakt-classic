import { follows } from '$test/beds/dom/follows.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import PosterStack from './PosterStack.svelte';

type Poster = { thumb: string };

function posters(count: number): Poster[] {
  return Array.from(
    { length: count },
    (_, index) => ({ thumb: `poster-${index + 1}.webp` }),
  );
}

const poster = createRawSnippet((entry: () => Poster) => ({
  render: () => `<img src="${entry().thumb}" alt="" />`,
}));

const key = (entry: Poster) => entry.thumb;

function renderStack(items: Poster[], count?: number) {
  const { container, rerender } = render(PosterStack<Poster>, {
    props: { items, key, poster, count },
  });
  const drawn = () =>
    [...container.querySelectorAll('img')].map((image) =>
      image.getAttribute('src')
    );

  const slots = () => [...container.querySelectorAll('.poster-stack-slot')];

  return { container, drawn, slots, rerender };
}

describe('component: PosterStack', () => {
  it('should draw each poster, in order', () => {
    const { drawn } = renderStack(posters(3));

    expect(drawn()).toEqual([
      'poster-1.webp',
      'poster-2.webp',
      'poster-3.webp',
    ]);
  });

  it('should draw only the first five posters', () => {
    const { drawn } = renderStack(posters(8));

    expect(drawn()).toEqual([
      'poster-1.webp',
      'poster-2.webp',
      'poster-3.webp',
      'poster-4.webp',
      'poster-5.webp',
    ]);
  });

  // The caller links the stack, so it adds no tab stop of its own.
  it('should render no link of its own', () => {
    const { container } = renderStack(posters(5));

    expect(container.querySelector('a')).toBeNull();
  });

  it("should keep each poster's node when the items reorder", async () => {
    const items = posters(3);
    const { container, rerender } = renderStack(items);
    const first = container.querySelector('img[src="poster-1.webp"]');

    await rerender({ items: items.toReversed() });

    expect(container.querySelectorAll('img').item(2)).toBe(first);
  });

  it('should draw the first poster at the front, the rest behind it', () => {
    const { container } = renderStack(posters(3));

    const items = [...container.querySelectorAll('.poster-stack-item')];

    expect(items.map((item) => item.classList.contains('is-front')))
      .toEqual([true, false, false]);
  });

  it('should stripe the slots up to five after the posters', () => {
    const { container, slots } = renderStack(posters(3), 3);

    const lastPoster = assertDefined(
      container.querySelector('img[src="poster-3.webp"]'),
    );

    expect(slots()).toHaveLength(2);
    expect(slots().every((slot) => follows(lastPoster, slot))).toBe(true);
  });

  it('should stripe all five slots for a list of items with no posters', () => {
    const { slots } = renderStack([], 4);

    expect(slots()).toHaveLength(5);
    expect(screen.queryByText('No items yet')).toBeNull();
  });

  it('should stripe no slot once five posters show', () => {
    const { slots } = renderStack(posters(8), 8);

    expect(slots()).toEqual([]);
  });

  it('should stripe no slot while the count is not known', () => {
    const { slots } = renderStack(posters(2));

    expect(slots()).toEqual([]);
  });

  it('should show the No items yet box, and no slot, at a count of 0', () => {
    const { slots } = renderStack([], 0);

    expect(screen.getByText('No items yet')).toBeInTheDocument();
    expect(slots()).toEqual([]);
  });

  it('should show no box while the count is not known', () => {
    renderStack([]);

    expect(screen.queryByText('No items yet')).toBeNull();
  });
});

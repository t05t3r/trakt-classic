import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { KnownForTitle } from '$lib/features/people/toKnownForTitles.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { cardLines } from '$test/beds/media-card/cardLines.ts';
import { findDroppedDevs } from '$test/beds/media-card/findDroppedDevs.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { creditOf } from '$test/beds/people/creditOf.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import KnownFor from './KnownFor.svelte';

const titleOf = (
  { role, ...fields }: Parameters<typeof creditOf>[0] & { role?: string },
): KnownForTitle => {
  const { key, media } = creditOf(fields);

  return { key, media, role };
};

const TITLES = [
  titleOf({ id: 1, title: 'The Martian', year: 2015, role: 'Mark Watney' }),
  titleOf({ id: 2, title: 'Unplaced', year: 2010 }),
  titleOf({ id: 3, title: 'Unreleased', year: undefined }),
];

const renderKnownFor = (
  status: SectionStatus<ReadonlyArray<KnownForTitle>>,
) => renderComponent(KnownFor, { props: { status } });

describe('component: KnownFor', () => {
  it('should head its cards, the first word bold', () => {
    const { container } = renderKnownFor({ kind: 'ready', data: TITLES });
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Known For',
    });

    expect(heading.querySelector('b')).toHaveTextContent(/^Known$/);
    expect(posterCardNames(container)).toEqual([
      'The Martian',
      'Unplaced',
      'Unreleased',
    ]);
  });

  it('should show the year, then the role, under the title, and no line for one it lacks', () => {
    const { container } = renderKnownFor({ kind: 'ready', data: TITLES });
    const cards = [
      ...container.querySelectorAll<HTMLElement>('.trakt-poster-card'),
    ];

    expect(cards.map(cardLines)).toEqual([
      ['2015', 'Mark Watney'],
      ['2010'],
      [],
    ]);
  });

  it('should badge a dropped show with its drop date', async () => {
    renderKnownFor({
      kind: 'ready',
      data: [
        {
          key: ShowDevsMappedMock.key,
          media: ShowDevsMappedMock,
          role: undefined,
        },
        titleOf({ id: ShowDevsMappedMock.id, title: 'The Martian' }),
      ],
    });

    expect(await findDroppedDevs()).toBeVisible();
    expect(screen.getAllByRole('img', { name: /^Dropped on/ })).toHaveLength(1);
  });

  it('should spin beside its heading while it loads', () => {
    renderKnownFor({ kind: 'loading' });

    expect(pendingSpinnerOf(screen.getByRole('heading', { name: 'Known For' })))
      .toBeInTheDocument();
  });

  it('should offer a retry in its section once it failed', async () => {
    const retry = vi.fn();
    renderKnownFor({ kind: 'error', retry });

    expect(screen.getByRole('heading', { name: 'Known For' })).toBeVisible();
    expect(screen.getByText("Couldn't load this section.")).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
  });

  it('should go with no title to show', () => {
    renderKnownFor({ kind: 'empty' });

    expect(screen.queryByRole('heading')).toBeNull();
  });
});

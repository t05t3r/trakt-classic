import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { avatarImage } from '$test/beds/media/avatarImage.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ListsBlock from './ListsBlock.svelte';

type ListsStatus = SectionStatus<ReadonlyArray<MediaListSummary>>;

function renderBlock(status: ListsStatus) {
  return render(ListsBlock, { props: { status } });
}

function renderLists(...lists: ReadonlyArray<MediaListSummary>) {
  return renderBlock({ kind: 'ready', data: lists });
}

describe('component: ListsBlock', () => {
  it('should head the block Lists', () => {
    renderLists(OFFICIAL_MEDIA_LIST);

    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent(/^Lists$/);
  });

  it('should mark the block busy while the lists load', () => {
    renderBlock(LOADING_STATUS);

    expect(screen.getByRole('region', { name: 'Lists' }))
      .toHaveAttribute('aria-busy', 'true');
  });

  it('should say the title is on no lists when there are none', () => {
    renderBlock({ kind: 'empty' });

    expect(screen.getByText('Not on any lists yet.')).toBeInTheDocument();
  });

  it('should retry the lists once they fail', async () => {
    const retry = vi.fn();
    renderBlock({ kind: 'error', retry });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
  });

  it('should render one row per list, in order', () => {
    renderLists(OFFICIAL_MEDIA_LIST, PERSONAL_MEDIA_LIST);

    expect(
      screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) =>
        textContent?.trim()
      ),
    ).toEqual([OFFICIAL_MEDIA_LIST.name, PERSONAL_MEDIA_LIST.name]);
  });

  it('should link an official list to its official page', () => {
    renderLists(OFFICIAL_MEDIA_LIST);

    expect(screen.getByRole('link', { name: OFFICIAL_MEDIA_LIST.name }))
      .toHaveAttribute('href', `/lists/official/${OFFICIAL_MEDIA_LIST.id}`);
  });

  it("should link a personal list to its owner's list page", () => {
    renderLists(PERSONAL_MEDIA_LIST);

    expect(screen.getByRole('link', { name: PERSONAL_MEDIA_LIST.name }))
      .toHaveAttribute(
        'href',
        `/users/${PERSONAL_MEDIA_LIST.user.slug}/lists/${PERSONAL_MEDIA_LIST.slug}`,
      );
  });

  it('should render a personal list plain when its owner has no slug', () => {
    renderLists({
      ...PERSONAL_MEDIA_LIST,
      user: { ...PERSONAL_MEDIA_LIST.user, slug: null },
    });

    expect(screen.getByRole('heading', { name: PERSONAL_MEDIA_LIST.name }))
      .toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it("should not link the owner's avatar", () => {
    const { container } = renderLists(PERSONAL_MEDIA_LIST);

    expect(avatarImage(container)?.closest('a')).toBeNull();
  });

  it("should render the rows as the detail page's variant", () => {
    const { container } = renderLists(OFFICIAL_MEDIA_LIST, PERSONAL_MEDIA_LIST);

    expect(
      [...container.querySelectorAll('.trakt-list-row')].map((row) =>
        row.getAttribute('data-variant')
      ),
    ).toEqual(['summary', 'summary']);
  });
});

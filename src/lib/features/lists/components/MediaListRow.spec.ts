import { captionTag } from '#test/beds/badges/captionTag.ts';
import { countButtons } from '#test/beds/buttons/countButtons.ts';
import { countFigures } from '#test/beds/buttons/countFigures.ts';
import { spokenParts } from '#test/beds/buttons/spokenParts.ts';
import { settledButton } from '#test/beds/buttons/settledButton.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { queryCaptionTag } from '#test/beds/badges/queryCaptionTag.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { posterStackSources } from '#test/beds/media/posterStackSources.ts';
import { progressLinkList } from '#test/beds/lists/progressLinkList.ts';
import { progressLinkUrl } from '#test/beds/lists/progressLinkUrl.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import { OFFICIAL_MEDIA_LIST } from '#mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '#mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST_PROGRESS } from '#mocks/data/lists/PERSONAL_MEDIA_LIST_PROGRESS.ts';
import { ExtendedUserSettingsMappedMock } from '#mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import MediaListRow from './MediaListRow.svelte';
import type { MediaListRowProps } from './MediaListRowProps.ts';

function renderRow(props: MediaListRowProps) {
  return renderComponent(MediaListRow, { props });
}

const BUILT_IN_LIST: MediaListRowProps['list'] = {
  name: 'Watchlist',
  description: '',
  type: 'watchlist',
  count: 69,
  posters: [],
  user: ExtendedUserSettingsMappedMock,
};

const itemsBox = (container: HTMLElement) => assertDefined(countButtons(container).at(0));

describe('component: MediaListRow', () => {
  it('should tag an official list Official List, on the accent', () => {
    renderRow({ list: OFFICIAL_MEDIA_LIST });

    expect(captionTag('Official List')).toHaveAttribute('data-color', 'accent');
  });

  it('should credit an official list to Trakt', () => {
    renderRow({ list: OFFICIAL_MEDIA_LIST });

    expect(screen.getByRole('heading', { name: 'by Trakt' })).toBeInTheDocument();
  });

  it('should not tag a personal list Official List', () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(screen.queryByText('Official List')).toBeNull();
  });

  it('should tag a private list Private, in the generic colour', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, privacy: 'private' } });

    expect(captionTag('Private')).toHaveAttribute('data-color', 'generic');
  });

  it.each(['public', 'link', 'friends'] as const)('should not tag a %s list Private', (privacy) => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, privacy } });

    expect(screen.queryByText('Private')).toBeNull();
  });

  it("should show the caller's tags after its own", () => {
    const tags = createRawSnippet(() => ({
      render: () => '<span class="trakt-caption-tag">Me</span>',
    }));

    renderRow({ list: { ...OFFICIAL_MEDIA_LIST, privacy: 'private' }, tags });

    expect(
      [...document.querySelectorAll('.trakt-caption-tag')].map((tag) => tag.textContent),
    ).toEqual(['Official List', 'Private', 'Me']);
  });

  it('should credit a VIP owner in the heading alone, with no VIP tag', () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(screen.getByRole('heading', { name: 'by Harry Du Bois VIP' })).toBeInTheDocument();
    expect(queryCaptionTag('VIP')).toBeNull();
  });

  it('should box the items, short, their full number in the tooltip', async () => {
    stubClientRects();
    const { container } = renderRow({ list: { ...PERSONAL_MEDIA_LIST, count: 1190 } });

    expect(spokenParts(itemsBox(container))).toEqual(['1.2K', 'Items']);
    expect(await hoverTooltipLines(itemsBox(container))).toEqual(['1,190 Items']);
  });

  it('should box the items, then the likes', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(countFigures(container)).toEqual(['1', '892']);
    expect(spokenParts(itemsBox(container))).toEqual(['1', 'Item']);
    expect(countButtons(container).at(1)).toBe(screen.getByRole('button', { name: '892 Likes' }));
  });

  it('should show the likes box at 0 likes', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, likeCount: 0 } });

    expect(screen.getByRole('button', { name: '0 Likes' })).toBeInTheDocument();
  });

  it('should box the items alone on a Built-in list', () => {
    const { container } = renderRow({ list: BUILT_IN_LIST });

    expect(countFigures(container)).toEqual(['69']);
    expect(spokenParts(itemsBox(container))).toEqual(['69', 'Items']);
  });

  it.each([
    { state: 'blank while it is not known', count: undefined, figure: '' },
    { state: 'a dash once its read failed', count: null, figure: '–' },
  ])("should show a Built-in list's count $state", ({ count, figure }) => {
    const { container } = renderRow({ list: { ...BUILT_IN_LIST, count } });

    expect(countFigures(container)).toEqual([figure]);
    expect(spokenParts(itemsBox(container))).toEqual(['Items']);
  });

  it('should draw the versions glyph in the items box', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(glyphClasses(itemsBox(container))).toEqual([
      expect.stringContaining('tabler-icon-versions'),
    ]);
  });

  it('should show the word of both boxes beside its figure', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(countButtons(container).map((box) => box.classList.contains('has-word'))).toEqual([
      true,
      true,
    ]);
  });

  it('should link the items to the list, named with their word', () => {
    const { container } = renderRow({
      list: PERSONAL_MEDIA_LIST,
      href: UrlBuilder.users('harry_du_bois').lists('silos'),
    });

    expect(screen.getByRole('link', { name: '1 Item' })).toBe(itemsBox(container));
    expect(itemsBox(container)).toHaveAttribute('href', '/users/harry_du_bois/lists/silos');
  });

  it('should show the items as a plain count on a list with no link', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(countButtons(container)).toHaveLength(2);
    expect(itemsBox(container)).not.toHaveAttribute('href');
    expect(screen.queryByRole('link', { name: '1 Item' })).toBeNull();
  });

  it("should credit a Built-in list to the signed-in user's settings", () => {
    renderRow({
      list: {
        ...PERSONAL_MEDIA_LIST,
        type: 'watchlist',
        user: ExtendedUserSettingsMappedMock,
      },
    });

    expect(screen.getByRole('heading', { name: 'by Harry Du Bois VIP' })).toBeInTheDocument();
  });

  it("should show the list's description", () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(screen.getByText(PERSONAL_MEDIA_LIST.description)).toBeInTheDocument();
  });

  it("should fan the list's first five posters", () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(posterStackSources(container)).toEqual(
      PERSONAL_MEDIA_LIST.posters.slice(0, 5).map(({ url }) => url.thumb),
    );
  });

  it('should fan each poster once when the list repeats one', () => {
    const [first, second] = PERSONAL_MEDIA_LIST.posters;
    const posters = [assertDefined(first), assertDefined(second)];

    const { container } = renderRow({
      list: { ...PERSONAL_MEDIA_LIST, posters: [...posters, ...posters] },
    });

    expect(posterStackSources(container)).toEqual(posters.map(({ url }) => url.thumb));
  });

  it("should link the owner's avatar where the caller asks", () => {
    renderRow({
      list: PERSONAL_MEDIA_LIST,
      avatarHref: UrlBuilder.dashboard(),
    });

    expect(screen.getByRole('link', { name: 'Harry Du Bois' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });

  it('should show the No items yet box for a list of no items', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, count: 0, posters: [] } });

    expect(screen.getByText('No items yet')).toBeInTheDocument();
  });

  it('should hold the No items yet box back while the posters are not known', () => {
    renderRow({
      list: { ...PERSONAL_MEDIA_LIST, count: 0, posters: undefined },
    });

    expect(screen.queryByText('No items yet')).toBeNull();
  });

  it('should like the list from its likes box', async () => {
    const writes = recordWrites();
    renderRow({ list: PERSONAL_MEDIA_LIST });

    await userEvent.click(await settledButton('892 Likes'));

    await waitFor(() => expect(writes).toEqual([`POST /lists/${PERSONAL_MEDIA_LIST.id}/like`]));
  });

  it('should badge the row with its rank', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST, rank: 3 });

    expect(container.querySelector('.trakt-rank-badge')).toHaveTextContent(/^3$/);
  });

  it('should show no rank badge without a rank', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(container.querySelector('.trakt-rank-badge')).toBeNull();
  });

  describe('actions', () => {
    const HREF = UrlBuilder.users('harry_du_bois').lists('silos');

    it('should offer Share and the progress link on a linked list of items', () => {
      const { container } = renderRow({
        list: PERSONAL_MEDIA_LIST,
        href: HREF,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      });

      expect(screen.getByRole('button', { name: 'Share "Silos"' })).toBeInTheDocument();
      expect(progressLinkList(container)).toBe('harry_du_bois/5678');
    });

    it('should offer no actions on a list with no link', () => {
      const { container } = renderRow({
        list: PERSONAL_MEDIA_LIST,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      });

      expect(screen.queryByRole('button', { name: 'Share "Silos"' })).toBeNull();
      expect(progressLinkUrl(container)).toBeNull();
    });

    it("should hold the progress link's place while its count is not known", () => {
      const { container } = renderRow({
        list: { ...BUILT_IN_LIST, count: undefined },
        href: UrlBuilder.lists.watchlist('harry_du_bois'),
        progress: 'watchlist',
      });

      expect(screen.getByRole('button', { name: 'Share "Watchlist"' })).toBeInTheDocument();
      expect(progressLinkUrl(container)).toBeNull();
      expect(container.querySelector('.list-row-progress-slot')).not.toBeNull();
    });
  });
});

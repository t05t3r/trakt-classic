import { captionTag } from '$test/beds/badges/captionTag.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { queryCaptionTag } from '$test/beds/badges/queryCaptionTag.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { avatarImage } from '$test/beds/media/avatarImage.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { posterStackSources } from '$test/beds/media/posterStackSources.ts';
import { progressLinkList } from '$test/beds/lists/progressLinkList.ts';
import { progressLinkUrl } from '$test/beds/lists/progressLinkUrl.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { countStatLabels } from '$test/beds/stats/countStatLabels.ts';
import { countStatTexts } from '$test/beds/stats/countStatTexts.ts';
import { countStats } from '$test/beds/stats/countStats.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { LIKED_MEDIA_LIST } from '$mocks/data/lists/LIKED_MEDIA_LIST.ts';
import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST_PROGRESS } from '$mocks/data/lists/PERSONAL_MEDIA_LIST_PROGRESS.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import MediaListRow from './MediaListRow.svelte';
import type { MediaListRowProps } from './MediaListRowProps.ts';

function renderRow(
  props: MediaListRowProps,
  factory?: typeof useWaitForQueriesIdle,
) {
  return renderComponent(MediaListRow, { props, factory });
}

const NON_VIP_LIST = {
  ...PERSONAL_MEDIA_LIST,
  user: { ...PERSONAL_MEDIA_LIST.user, isVip: false },
};

const BUILT_IN_LIST: MediaListRowProps['list'] = {
  name: 'Watchlist',
  description: '',
  type: 'watchlist',
  count: 69,
  posters: [],
  user: ExtendedUserSettingsMappedMock,
};

describe('component: MediaListRow', () => {
  it("should credit a personal list to its owner's display name, in bold", () => {
    renderRow({ list: NON_VIP_LIST });

    const owner = screen.getByRole('heading', { name: 'by Harry Du Bois' });

    expect(owner.querySelector('b')).toHaveTextContent(/^Harry Du Bois$/);
  });

  it('should tag an official list Official List, on the accent', () => {
    renderRow({ list: OFFICIAL_MEDIA_LIST });

    expect(captionTag('Official List')).toHaveAttribute('data-color', 'accent');
  });

  it('should credit an official list to Trakt', () => {
    renderRow({ list: OFFICIAL_MEDIA_LIST });

    expect(screen.getByRole('heading', { name: 'by Trakt' }))
      .toBeInTheDocument();
  });

  it('should not tag a personal list Official List', () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(screen.queryByText('Official List')).toBeNull();
  });

  it('should tag a private list Private, in the generic colour', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, privacy: 'private' } });

    expect(captionTag('Private')).toHaveAttribute('data-color', 'generic');
  });

  it.each(['public', 'link', 'friends'] as const)(
    'should not tag a %s list Private',
    (privacy) => {
      renderRow({ list: { ...PERSONAL_MEDIA_LIST, privacy } });

      expect(screen.queryByText('Private')).toBeNull();
    },
  );

  it("should show the caller's tags after its own", () => {
    const tags = createRawSnippet(() => ({
      render: () => '<span class="trakt-caption-tag">Me</span>',
    }));

    renderRow({ list: { ...OFFICIAL_MEDIA_LIST, privacy: 'private' }, tags });

    expect(
      [...document.querySelectorAll('.trakt-caption-tag')]
        .map((tag) => tag.textContent),
    ).toEqual(['Official List', 'Private', 'Me']);
  });

  it("should ring a VIP owner's avatar in the VIP tier", () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(avatarImage(container)?.closest('[data-tier]'))
      .toHaveAttribute('data-tier', 'vip');
  });

  it("should ring another owner's avatar in the regular tier", () => {
    const { container } = renderRow({ list: NON_VIP_LIST });

    expect(avatarImage(container)?.closest('[data-tier]'))
      .toHaveAttribute('data-tier', 'regular');
  });

  it("should read VIP after a VIP owner's name, in the owner's heading, with no VIP tag", () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    const owner = screen.getByRole('heading', { name: 'by Harry Du Bois VIP' });

    expect(screen.getByText('VIP')).toHaveClass('owner-vip');
    expect(owner).toContainElement(screen.getByText('VIP'));
    expect(
      follows(assertDefined(owner.querySelector('b')), screen.getByText('VIP')),
    )
      .toBe(true);
    expect(queryCaptionTag('VIP')).toBeNull();
  });

  it('should not read VIP for an owner who is not one', () => {
    renderRow({ list: NON_VIP_LIST });

    expect(screen.queryByText('VIP')).toBeNull();
  });

  it('should show the item count, grouped, labelled Items', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, count: 1190 } });

    expect(countStat('Items')).toHaveTextContent(/^1,190 Items$/);
  });

  it('should show the likes, then the comments, after the items', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(countStatTexts(container))
      .toEqual(['1 Item', '892 Likes', '2 Comments']);
  });

  it('should show the likes stat at 0 likes', () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, likeCount: 0 } });

    expect(countStat('Likes')).toHaveTextContent(/^0 Likes$/);
  });

  it('should show the items stat alone on a Built-in list', () => {
    const { container } = renderRow({ list: BUILT_IN_LIST });

    expect(countStatTexts(container))
      .toEqual(['69 Items']);
  });

  it('should show the items under the file glyph at the default size, then the likes and comments large', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    const stats = countStats(container);

    expect(countStatLabels(container)).toEqual(['Item', 'Likes', 'Comments']);
    expect(glyphClasses(countStat('Item'))).toEqual([
      expect.stringContaining('tabler-icon-file'),
    ]);
    expect(stats.map((stat) => stat.getAttribute('data-size')))
      .toEqual([null, 'lg', 'lg']);
  });

  it("should show each stat's label from the tablet's width", () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(countStats(container).map((stat) => stat.getAttribute('data-label')))
      .toEqual(['tablet', 'tablet', 'tablet']);
  });

  it("should credit a Built-in list to the signed-in user's settings", () => {
    renderRow({
      list: {
        ...PERSONAL_MEDIA_LIST,
        type: 'watchlist',
        user: ExtendedUserSettingsMappedMock,
      },
    });

    expect(screen.getByRole('heading', { name: 'by Harry Du Bois VIP' }))
      .toBeInTheDocument();
  });

  it("should show the list's description", () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    expect(screen.getByText(PERSONAL_MEDIA_LIST.description))
      .toBeInTheDocument();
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

    expect(posterStackSources(container))
      .toEqual(posters.map(({ url }) => url.thumb));
  });

  it("should show the owner's avatar, not as a link", () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST });

    const avatar = avatarImage(container);

    expect(avatar).toHaveAttribute('src', PERSONAL_MEDIA_LIST.user.avatar.url);
    expect(avatar?.closest('a')).toBeNull();
  });

  it("should link the owner's avatar, named with the owner's display name", () => {
    const { container } = renderRow({
      list: PERSONAL_MEDIA_LIST,
      avatarHref: UrlBuilder.dashboard(),
    });

    const link = screen.getByRole('link', { name: 'Harry Du Bois' });

    expect(link).toHaveAttribute('href', '/dashboard');
    expect(avatarImage(container)?.closest('a')).toBe(link);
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

  it('should draw the likes of a list the viewer likes under the filled thumb-up', async () => {
    renderRow({ list: LIKED_MEDIA_LIST });

    await waitFor(() =>
      expect(glyphClasses(countStat('Likes'))).toEqual([
        expect.stringContaining('tabler-icon-thumb-up-filled'),
      ])
    );
  });

  it('should like the list from its likes stat', async () => {
    const writes = recordWrites();
    renderRow({ list: PERSONAL_MEDIA_LIST });

    await userEvent.click(await settledButton('892 Likes'));

    await waitFor(() =>
      expect(writes).toEqual([`POST /lists/${PERSONAL_MEDIA_LIST.id}/like`])
    );
  });

  it('should draw the likes of a list the viewer does not like under the outline thumb-up', async () => {
    const { hooks } = renderRow(
      { list: PERSONAL_MEDIA_LIST },
      useWaitForQueriesIdle,
    );
    await (await hooks)();

    expect(glyphClasses(countStat('Likes'))).toEqual([
      expect.stringMatching(/tabler-icon-thumb-up( |$)/),
    ]);
  });

  it('should badge the row with its rank', () => {
    const { container } = renderRow({ list: PERSONAL_MEDIA_LIST, rank: 3 });

    expect(container.querySelector('.trakt-rank-badge'))
      .toHaveTextContent(/^3$/);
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

      expect(screen.getByRole('button', { name: 'Share "Silos"' }))
        .toBeInTheDocument();
      expect(progressLinkList(container)).toBe('harry_du_bois/5678');
    });

    it('should offer no actions on a list with no link', () => {
      const { container } = renderRow({
        list: PERSONAL_MEDIA_LIST,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      });

      expect(screen.queryByRole('button', { name: 'Share "Silos"' }))
        .toBeNull();
      expect(progressLinkUrl(container)).toBeNull();
    });

    it('should offer Share but no progress link on an empty list', () => {
      const { container } = renderRow({
        list: { ...PERSONAL_MEDIA_LIST, count: 0, posters: [] },
        href: HREF,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      });

      expect(screen.getByRole('button', { name: 'Share "Silos"' }))
        .toBeInTheDocument();
      expect(progressLinkUrl(container)).toBeNull();
    });

    it('should hold the progress link back while the count is not known', () => {
      const { container } = renderRow({
        list: { ...BUILT_IN_LIST, count: undefined },
        href: UrlBuilder.lists.watchlist('harry_du_bois'),
        progress: 'watchlist',
      });

      expect(screen.getByRole('button', { name: 'Share "Watchlist"' }))
        .toBeInTheDocument();
      expect(progressLinkUrl(container)).toBeNull();
    });
  });
});

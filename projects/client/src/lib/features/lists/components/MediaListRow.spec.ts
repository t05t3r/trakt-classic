import { avatarImage } from '$test/beds/media/avatarImage.ts';
import { posterStackSources } from '$test/beds/media/posterStackSources.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MediaListRow from './MediaListRow.svelte';
import type { MediaListRowProps } from './MediaListRowProps.ts';

function renderRow(props: MediaListRowProps) {
  return render(MediaListRow, { props });
}

describe('component: MediaListRow', () => {
  it("should credit a personal list to its owner's display name, in bold", () => {
    renderRow({ list: PERSONAL_MEDIA_LIST });

    const owner = screen.getByRole('heading', { name: 'by Harry Du Bois' });

    expect(owner.querySelector('b')).toHaveTextContent(/^Harry Du Bois$/);
  });

  it('should read an official list as Official List, in a pill', () => {
    renderRow({ list: OFFICIAL_MEDIA_LIST });

    const owner = screen.getByRole('heading', { name: 'Official List' });

    expect(owner.querySelector('.trakt-pill'))
      .toHaveTextContent(/^Official List$/);
  });

  it("should show the list's item count", () => {
    renderRow({ list: { ...PERSONAL_MEDIA_LIST, count: 1190 } });

    expect(countStat('Items')).toHaveTextContent(/^1,190 Items$/);
  });

  it("should credit a Built-in list to the signed-in user's settings", () => {
    renderRow({
      list: {
        ...PERSONAL_MEDIA_LIST,
        type: 'watchlist',
        user: ExtendedUserSettingsMappedMock,
      },
    });

    expect(screen.getByRole('heading', { name: 'by Harry Du Bois' }))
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

  it("should render the detail page's variant when asked", () => {
    const { container } = renderRow({
      list: PERSONAL_MEDIA_LIST,
      variant: 'summary',
    });

    expect(container.querySelector('.trakt-list-row'))
      .toHaveAttribute('data-variant', 'summary');
  });
});

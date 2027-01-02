import type { RatingStoreProps } from '#lib/features/media-actions/stores/useRating.ts';
import type { InfoSection } from '#lib/sections/summary/InfoSection.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { MATRIX } from '#mocks/data/media-actions/MATRIX.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { glyphSnippet } from '#test/beds/buttons/glyphSnippet.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import TitleInfo from './TitleInfo.svelte';
import type { ExternalLink } from './TitleInfoProps.ts';

const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

const SECTIONS: ReadonlyArray<InfoSection> = [
  { id: 'overview', label: 'Overview', content: glyphSnippet },
];

const LINKS: ReadonlyArray<ExternalLink> = [
  {
    key: 'imdb',
    label: 'IMDb',
    href: 'https://www.imdb.com/title/tt28015403',
  },
  {
    key: 'tmdb',
    label: 'TMDB',
    href: 'https://www.themoviedb.org/movie/1138194',
  },
];

function infoProps(ratingTarget?: RatingStoreProps) {
  return {
    poster: {
      src: MovieHereticMappedMock.poster.url.thumb,
      title: MovieHereticMappedMock.title,
      ratingTarget,
    },
    links: LINKS,
    sections: SECTIONS,
  };
}

function renderInfo(links: ReadonlyArray<ExternalLink> = LINKS) {
  return renderComponent(TitleInfo, { props: { ...infoProps(), links } });
}

function link(name: string) {
  return screen.findByRole('link', { name });
}

beforeEach(() => {
  setLayout('desktop');
});

describe('section: TitleInfo', () => {
  // Safari drops the list role of a list with no markers unless it is explicit.
  it('should list the external links under the entries, with an explicit list role', async () => {
    renderInfo();
    await link('IMDb');

    const lists = screen.getAllByRole('list');

    expect(lists.map((list) => list.getAttribute('role')))
      .toEqual(['list', 'list']);
    expect(
      within(assertDefined(lists.at(1))).getAllByRole('link').map((
        { textContent },
      ) => textContent?.trim()),
    ).toEqual(['IMDb', 'TMDB']);
  });

  it('should show no list of links when there are none', async () => {
    renderInfo([]);
    await link('Overview');

    expect(screen.getAllByRole('list')).toHaveLength(1);
  });

  it('should open the external links in a new tab', async () => {
    renderInfo();

    const imdb = await link('IMDb');

    expect(imdb).toHaveAttribute('href', LINKS.at(0)?.href);
    expect(imdb).toHaveAttribute('target', '_blank');
  });

  it('should list an official site that shares its address with another chip', async () => {
    const imdb = LINKS.at(0)?.href ?? '';
    renderInfo([
      { key: 'official', label: 'Official Site', href: imdb },
      ...LINKS,
    ]);

    expect(await link('Official Site')).toHaveAttribute('href', imdb);
    expect(await link('IMDb')).toHaveAttribute('href', imdb);
  });

  it("should show the viewer's rating in the sidebar poster's corner", async () => {
    renderComponent(TitleInfo, { props: infoProps(HERETIC) });

    expect(await screen.findByRole('img', { name: 'Your rating: 10' }))
      .toBeVisible();
  });

  it("should show the new target's own rating once the target changes", async () => {
    const { rerender } = renderComponent(TitleInfo, {
      props: infoProps(HERETIC),
    });
    await screen.findByRole('img', { name: 'Your rating: 10' });

    await rerender(infoProps(MATRIX));

    await waitFor(() =>
      expect(screen.queryByRole('img', { name: /^Your rating/ })).toBeNull()
    );
  });
});

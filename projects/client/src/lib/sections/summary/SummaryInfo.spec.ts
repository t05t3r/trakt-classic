import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { RatingStoreProps } from '$lib/features/media-actions/stores/useRating.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { MATRIX } from '$mocks/data/media-actions/MATRIX.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { expectDirectionalIcon } from '$test/beds/direction/expectDirectionalIcon.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { tooltipOf } from '$test/beds/tooltip/tooltipOf.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { controlViewport } from '$test/beds/viewport/controlViewport.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import type { InfoSection } from './InfoSection.ts';
import type { ExternalLink } from './SummaryInfoProps.ts';
import SummaryInfo from './SummaryInfo.svelte';

const viewport = controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function content(text: string) {
  return createRawSnippet(() => ({ render: () => `<p>${text}</p>` }));
}

const SECTIONS: ReadonlyArray<InfoSection> = [
  { id: 'overview', label: 'Overview', content: content('The overview') },
  {
    id: 'comments',
    label: 'Comments',
    count: 1233,
    content: content('The comments'),
  },
  { id: 'lists', label: 'Lists', content: content('The lists') },
];

const SECTIONS_WITH_MORE: ReadonlyArray<InfoSection> = [
  ...SECTIONS.slice(0, 2),
  {
    id: 'lists',
    label: 'Lists',
    more: { href: '/movies/heretic-2024/lists/all', label: 'See all lists' },
    content: content('The lists'),
  },
];

const SECTIONS_WITH_HREF: ReadonlyArray<InfoSection> = [
  ...SECTIONS.slice(0, 2),
  {
    id: 'lists',
    label: 'Lists',
    href: '/movies/heretic-2024/lists',
    content: content('The lists'),
  },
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

function renderInfo(
  sections: ReadonlyArray<InfoSection> = SECTIONS,
  links: ReadonlyArray<ExternalLink> = LINKS,
) {
  return renderComponent(SummaryInfo, {
    props: { ...infoProps(), links, sections },
  });
}

function entry(name: string | RegExp) {
  return screen.findByRole('link', { name });
}

describe('SummaryInfo', () => {
  it('should render one section per entry, under its anchor id', async () => {
    setLayout('desktop');
    const { container } = renderInfo();

    await screen.findByText('The overview');
    const sections = [...container.querySelectorAll('section[id]')];

    expect(sections.map((section) => section.id)).toEqual([
      'overview',
      'comments',
      'lists',
    ]);
    expect(sections.map((section) => section.textContent)).toEqual([
      'The overview',
      'The comments',
      'The lists',
    ]);
  });

  it('should link each sidebar entry to its section', async () => {
    setLayout('desktop');
    renderInfo();

    expect(await entry('Overview')).toHaveAttribute('href', '#overview');
    expect(await entry('1,233 Comments')).toHaveAttribute('href', '#comments');
  });

  // Safari drops the list role of a list with no markers unless it is explicit.
  it('should keep an explicit list role on the sidebar lists', async () => {
    setLayout('desktop');
    renderInfo();
    await entry('IMDb');

    expect(
      screen.getAllByRole('list').map((list) => list.getAttribute('role')),
    ).toEqual(['list', 'list']);
  });

  it('should leave the count blank while it loads', async () => {
    setLayout('desktop');
    renderInfo();

    expect(await entry('Lists')).toHaveAttribute('href', '#lists');
  });

  it('should open the external links in a new tab', async () => {
    setLayout('desktop');
    renderInfo();

    const imdb = await entry('IMDb');

    expect(imdb).toHaveAttribute('href', LINKS.at(0)?.href);
    expect(imdb).toHaveAttribute('target', '_blank');
  });

  it('should list an official site that shares its address with another chip', async () => {
    setLayout('desktop');
    const imdb = LINKS.at(0)?.href ?? '';
    renderInfo(SECTIONS, [
      { key: 'official', label: 'Official Site', href: imdb },
      ...LINKS,
    ]);

    expect(await entry('Official Site')).toHaveAttribute('href', imdb);
    expect(await entry('IMDb')).toHaveAttribute('href', imdb);
  });

  it('should mark the entry of the section in view', async () => {
    setLayout('desktop');
    const { container } = renderInfo();
    const comments = await entry('1,233 Comments');
    const section = assertDefined(
      container.querySelector('#comments'),
      'no comments section',
    );

    viewport.enter(section);

    await waitFor(() =>
      expect(comments).toHaveAttribute('aria-current', 'true')
    );
    expect(await entry('Overview')).not.toHaveAttribute('aria-current');
  });

  it('should link an entry that has its own href there, onward with an arrow while it is not current', async () => {
    setLayout('desktop');
    renderInfo(SECTIONS_WITH_HREF);

    const lists = await entry('Lists');
    expect(lists).toHaveAttribute('href', '/movies/heretic-2024/lists');
    expect(lists).not.toHaveAttribute('aria-current');
    expectDirectionalIcon(lists.querySelector('svg'));
    expect(await entry('Overview')).toHaveAttribute('href', '#overview');
    expect((await entry('Overview')).querySelector('svg')).toBeNull();
  });

  it('should link the current entry to its own href with no arrow', async () => {
    setLayout('desktop');
    renderComponent(SummaryInfo, {
      props: {
        ...infoProps(),
        sections: SECTIONS_WITH_HREF,
        activeId: 'lists',
      },
    });

    const lists = await entry('Lists');
    expect(lists).toHaveAttribute('href', '/movies/heretic-2024/lists');
    expect(lists).toHaveAttribute('aria-current', 'true');
    expect(lists.querySelector('svg')).toBeNull();
  });

  it("should end an entry with its icon link, after the entry's own link", async () => {
    setLayout('desktop');
    renderInfo(SECTIONS_WITH_MORE);

    const icon = await entry('See all lists');
    expect(icon).toHaveAttribute('href', '/movies/heretic-2024/lists/all');
    expect(icon).toHaveTextContent(/^$/);
    expect(follows(await entry('Lists'), icon)).toBe(true);
    expectDirectionalIcon(icon.querySelector('svg'));
  });

  it("should show an icon link's label as its tooltip, which lets the pointer through to the entry above", async () => {
    stubClientRects();
    setLayout('desktop');
    renderInfo(SECTIONS_WITH_MORE);

    const link = await entry('See all lists');

    expect(await hoverTooltipLines(link)).toEqual(['See all lists']);
    expect(tooltipOf(link)).toHaveStyle({ pointerEvents: 'none' });
  });

  // The current link's state colours the icon link right after it.
  it("should put the icon link right after its current entry's link", async () => {
    setLayout('desktop');
    renderComponent(SummaryInfo, {
      props: {
        ...infoProps(),
        sections: SECTIONS_WITH_MORE,
        activeId: 'lists',
      },
    });

    const lists = await entry('Lists');
    expect(lists).toHaveAttribute('aria-current', 'true');
    expect(lists.nextElementSibling).toBe(await entry('See all lists'));
  });

  it('should end an entry with no icon link when it has none', async () => {
    setLayout('desktop');
    renderInfo();

    await entry('Lists');
    const [entries] = screen.getAllByRole('list');

    expect(
      within(assertDefined(entries)).getAllByRole('link').map((
        { textContent },
      ) => textContent?.trim()),
    ).toEqual(['Overview', '1,233 Comments', 'Lists']);
  });

  it('should mark the given entry current, whatever section is in view', async () => {
    setLayout('desktop');
    const { container } = renderComponent(SummaryInfo, {
      props: { ...infoProps(), activeId: 'lists' },
    });
    const lists = await entry('Lists');
    expect(lists).toHaveAttribute('aria-current', 'true');

    viewport.enter(
      assertDefined(
        container.querySelector('#comments'),
        'no comments section',
      ),
    );
    await waitNegativeClaim();

    expect(lists).toHaveAttribute('aria-current', 'true');
    expect(await entry('1,233 Comments')).not.toHaveAttribute('aria-current');
  });

  it('should mark no entry and watch no section when given none as the current one', async () => {
    setLayout('desktop');
    const { container } = renderComponent(SummaryInfo, {
      props: { ...infoProps(), activeId: null },
    });
    await entry('Lists');
    const section = assertDefined(
      container.querySelector('#comments'),
      'no comments section',
    );

    expect(viewport.rootMarginsOf(section)).toEqual([]);
    viewport.enter(section);
    await waitNegativeClaim();

    expect(container.querySelector('[aria-current]')).toBeNull();
  });

  it('should mark no entry after the sidebar comes back until a section is in view', async () => {
    setLayout('desktop');
    const { container } = renderInfo();
    const before = await entry('1,233 Comments');
    const section = assertDefined(
      container.querySelector('#comments'),
      'no comments section',
    );
    viewport.enter(section);
    await waitFor(() => expect(before).toHaveAttribute('aria-current', 'true'));

    setLayout('mobile');
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Overview' })).toBeNull()
    );
    setLayout('desktop');
    const comments = await entry('1,233 Comments');

    expect(comments).not.toHaveAttribute('aria-current');
    viewport.enter(section);
    await waitFor(() =>
      expect(comments).toHaveAttribute('aria-current', 'true')
    );
  });

  it("should scroll the URL hash's section into view on render", async () => {
    setLayout('desktop');
    openAt('/movies/heretic-2024#comments');
    const scroll = stubScrollIntoView();
    const { container } = renderInfo();

    await screen.findByText('The comments');

    expect(scroll).toHaveBeenCalledWith({ block: 'start' });
    expect(scroll.mock.contexts.at(0)).toBe(
      container.querySelector('#comments'),
    );
  });

  it("should stop holding the URL hash's section once it unmounts", async () => {
    setLayout('desktop');
    openAt('/movies/heretic-2024#comments');
    const { resize } = controlResize();
    const scroll = stubScrollIntoView();
    const { unmount } = renderInfo();
    await screen.findByText('The comments');

    unmount();
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before);
  });

  // The grid's gutter rule takes its direct children only, so the sidebar's class carries it.
  it('should render the sidebar as a grandchild of the grid', async () => {
    setLayout('desktop');
    const { container } = renderInfo();
    await entry('Overview');

    const sidebar = container.querySelector('.info-sidebar');
    const grid = container.querySelector("[data-layout='grid']");

    expect(grid).not.toBeNull();
    expect(sidebar?.parentElement?.parentElement).toBe(grid);
  });

  it("should render the switcher as the info wrapper's first child", async () => {
    setLayout('desktop');
    const switcher = createRawSnippet(() => ({
      render: () => '<nav aria-label="Season">4 3 2 1</nav>',
    }));
    const { container } = renderComponent(SummaryInfo, {
      props: { ...infoProps(), switcher },
    });
    await entry('Overview');

    const wrapper = container.querySelector('#info-wrapper');
    expect(wrapper?.firstElementChild).toBe(
      screen.getByRole('navigation', { name: 'Season' }),
    );
  });

  // The sidebar's poster reaches higher over the hero to clear the switcher.
  it('should mark the info wrapper as holding a switcher when given one', async () => {
    setLayout('desktop');
    const switcher = createRawSnippet(() => ({
      render: () => '<nav aria-label="Season"></nav>',
    }));
    const { container } = renderComponent(SummaryInfo, {
      props: { ...infoProps(), switcher },
    });
    await entry('Overview');

    expect(container.querySelector('#info-wrapper')).toHaveClass(
      'has-switcher',
    );
  });

  it('should not mark the info wrapper without a switcher', async () => {
    setLayout('desktop');
    const { container } = renderInfo();
    await entry('Overview');

    expect(container.querySelector('#info-wrapper')).not.toHaveClass(
      'has-switcher',
    );
  });

  describe('a band', () => {
    const band = createRawSnippet(() => ({
      render: () => '<section aria-label="Toolbar"></section>',
    }));

    it('should render the band above the grid', async () => {
      setLayout('desktop');
      const { container } = renderComponent(SummaryInfo, {
        props: { ...infoProps(), band },
      });
      await entry('Overview');

      const grid = assertDefined(
        container.querySelector<HTMLElement>("[data-layout='grid']"),
        'no grid',
      );
      const toolbar = screen.getByRole('region', { name: 'Toolbar' });
      expect(follows(toolbar, grid)).toBe(true);
      expect(toolbar).not.toContainElement(grid);
    });

    // The sidebar's poster sits higher by the band's height, so it keeps its place over the hero.
    it('should mark the info wrapper as holding a band', async () => {
      setLayout('desktop');
      const { container } = renderComponent(SummaryInfo, {
        props: { ...infoProps(), band },
      });
      await entry('Overview');

      expect(container.querySelector('#info-wrapper')).toHaveClass('has-band');
    });

    it('should not mark the info wrapper without a band', async () => {
      setLayout('desktop');
      const { container } = renderInfo();
      await entry('Overview');

      expect(container.querySelector('#info-wrapper')).not.toHaveClass(
        'has-band',
      );
    });
  });

  it('should not render the sidebar on phones', async () => {
    setLayout('mobile');
    const { container } = renderInfo();

    await waitFor(() =>
      expect(container.querySelector('#overview')).not.toBeNull()
    );
    await waitNegativeClaim();

    expect(screen.queryByRole('link', { name: 'Overview' })).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it("should show the viewer's rating in the sidebar poster's corner", async () => {
    setLayout('desktop');
    renderComponent(SummaryInfo, { props: infoProps(HERETIC) });

    expect(await screen.findByRole('img', { name: 'Your rating: 10' }))
      .toBeVisible();
  });

  it("should show the new target's own rating once the target changes", async () => {
    setLayout('desktop');
    const { rerender } = renderComponent(SummaryInfo, {
      props: infoProps(HERETIC),
    });
    await screen.findByRole('img', { name: 'Your rating: 10' });

    await rerender(infoProps(MATRIX));

    await waitFor(() =>
      expect(screen.queryByRole('img', { name: /^Your rating/ })).toBeNull()
    );
  });
});

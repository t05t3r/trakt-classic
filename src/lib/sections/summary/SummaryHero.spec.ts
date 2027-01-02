import { MovieMatrixMappedMock } from '#mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { render, screen, within } from '@testing-library/svelte';
import { type ComponentProps, createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { follows } from '#test/beds/dom/follows.ts';
import { expectTagAfterBreadcrumb } from '#test/beds/summary/expectTagAfterBreadcrumb.ts';
import SummaryHero from './SummaryHero.svelte';

const BACKDROP = MovieMatrixMappedMock.cover.url.full;

const CRUMBS = [
  { href: '/lists/official/1234', label: 'Top Gun Collection' },
] as const;

const SILO_CRUMBS = [
  { href: '/shows/silo', label: 'Silo' },
  { href: '/shows/silo/seasons/1', label: 'Season 1' },
] as const;

const PREMIERE_TAG = {
  type: 'season_premiere',
  text: 'Season Premiere',
} as const;

const poster = createRawSnippet(() => ({
  render: () => '<span>FROM poster</span>',
}));

const ratings = createRawSnippet(() => ({
  render: () => '<span>FROM ratings</span>',
}));

const neighbours = createRawSnippet(() => ({
  render: () => '<a href="/shows/from/seasons/3">Previous season</a>',
}));

const breadcrumb = () => screen.getByRole('navigation', { name: 'Breadcrumb' });

// The bar above the title, and the one phones show the tag in above it.
const barsIn = (container: HTMLElement) => ({
  bar: container.querySelector<HTMLElement>('.hero-bar'),
  phoneTag: container.querySelector<HTMLElement>('.hero-mobile-tags'),
});

const columnOf = (container: HTMLElement) =>
  Array.from(container.querySelector('.hero-title-column')?.children ?? []);

describe('component: SummaryHero', () => {
  it('should title the page with the year after the title', () => {
    render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'Top Gun: Maverick', year: 2022 },
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Top Gun: Maverick 2022',
    );
  });

  it('should leave the year out when there is none', () => {
    render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'Top Gun: Maverick', year: null },
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /^Top Gun: Maverick$/,
    );
  });

  it('should put the certification in the title after the year', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'FROM',
        year: 2022,
        certification: 'TV-MA',
      },
    });

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/^FROM 2022TV-MA$/);
    expect(heading.querySelector('.trakt-certification')).not.toBeNull();
  });

  it('should leave no text between the year and the certification', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'FROM',
        year: 2022,
        certification: 'TV-MA',
      },
    });

    const nodes = Array.from(
      screen.getByRole('heading', { level: 1 }).childNodes,
    );
    const indexOf = (className: string) =>
      nodes.findIndex((node) =>
        node instanceof Element && node.classList.contains(className)
      );
    const year = indexOf('hero-year');
    const chip = indexOf('trakt-certification');

    expect(year).not.toBe(-1);
    expect(chip).toBeGreaterThan(year);
    const textBetween = nodes
      .slice(year + 1, chip)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent);
    expect(textBetween).toEqual([]);
  });

  it.each([null, undefined])(
    'should show no certification chip for %s',
    (certification) => {
      const { container } = render(SummaryHero, {
        props: { backdrop: BACKDROP, title: 'FROM', year: 2022, certification },
      });

      expect(container.querySelector('.trakt-certification')).toBeNull();
    },
  );

  it('should put the breadcrumb in a navigation above the title, outside any heading', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'Top Gun: Maverick',
        year: 2022,
        crumbs: CRUMBS,
      },
    });

    expect(breadcrumb()).toHaveTextContent(/^Top Gun Collection$/);
    expect(
      within(breadcrumb()).getByRole('link', {
        name: 'Top Gun Collection',
      }),
    ).toHaveAttribute('href', '/lists/official/1234');
    expect(follows(breadcrumb(), screen.getByRole('heading'))).toBe(true);
    expect(breadcrumb().closest('h1, h2, h3, h4, h5, h6')).toBeNull();
  });

  it('should link each crumb in order, a slash apart', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'Freedom Day',
        year: 2023,
        crumbs: SILO_CRUMBS,
      },
    });

    expect(breadcrumb()).toHaveTextContent(/^Silo\s?\/\s?Season 1$/);
    expect(
      within(breadcrumb()).getAllByRole('link').map((link) =>
        link.getAttribute('href')
      ),
    ).toEqual(['/shows/silo', '/shows/silo/seasons/1']);
    expect(breadcrumb().querySelector('[aria-current]')).toBeNull();
  });

  it('should lead the breadcrumb with the current page, as plain text', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'FROM',
        year: 2022,
        current: 'Lists',
      },
    });

    expect(within(breadcrumb()).getByText('Lists'))
      .toHaveAttribute('aria-current', 'page');
    expect(within(breadcrumb()).queryByRole('link')).toBeNull();
  });

  it('should mark a current part that is no page as the current one of its set', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'Matt Damon',
        year: null,
        current: 'Acting',
        currentAs: 'true',
      },
    });

    expect(within(breadcrumb()).getByText('Acting'))
      .toHaveAttribute('aria-current', 'true');
  });

  it.each([
    [undefined, undefined],
    [[], undefined],
    [[], ''],
  ])(
    'should render no bar with crumbs %j, the current page %j and no tag',
    (crumbs, current) => {
      const { container } = render(SummaryHero, {
        props: {
          backdrop: BACKDROP,
          title: 'FROM',
          year: 2022,
          crumbs,
          current,
        },
      });

      expect(screen.queryByRole('navigation')).toBeNull();
      expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
      expect(columnOf(container)).toHaveLength(1);
    },
  );

  describe('the tag', () => {
    const renderTagged = (
      props: Partial<ComponentProps<typeof SummaryHero>> = {},
    ) =>
      render(SummaryHero, {
        props: {
          backdrop: BACKDROP,
          title: 'The Arrival',
          sxe: '4x01',
          year: 2026,
          certification: 'TV-MA',
          crumbs: CRUMBS,
          tag: PREMIERE_TAG,
          ...props,
        },
      });

    it('should end the bar above the title, outside its navigation and any heading', () => {
      renderTagged();

      const tag = expectTagAfterBreadcrumb(breadcrumb(), 'Season Premiere');
      expect(tag.closest('h1, h2, h3, h4, h5, h6')).toBeNull();
    });

    it.each([
      ['a crumb', { crumbs: CRUMBS }],
      ['the current page', { crumbs: [], current: 'Lists' }],
    ])(
      'should also fill a bar for phones, ahead of a bar that names %s, with nothing after the title',
      (_, pages) => {
        const { container } = renderTagged(pages);

        const { bar, phoneTag } = barsIn(container);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(columnOf(container)).toEqual([phoneTag, bar, heading]);
        expect(phoneTag).toHaveTextContent(/^Season Premiere$/);
        expect(phoneTag).not.toContainElement(breadcrumb());
        expect(phoneTag?.closest('h1, h2, h3, h4, h5, h6')).toBeNull();
        expect(heading).toHaveTextContent(/^4x01 The Arrival 2026TV-MA$/);
      },
    );

    it('should fill the one bar, with no navigation, when there is no page to name', () => {
      const { container } = renderTagged({ crumbs: [] });

      const { bar } = barsIn(container);
      expect(screen.queryByRole('navigation')).toBeNull();
      expect(bar).toContainElement(screen.getByText('Season Premiere'));
      expect(columnOf(container)).toEqual([bar, screen.getByRole('heading')]);
    });

    it('should leave the bar to the crumbs without a tag', () => {
      const { container } = renderTagged({ tag: undefined });

      const { bar } = barsIn(container);
      expect(bar).toHaveTextContent(/^Top Gun Collection$/);
      expect(container.querySelector('.hero-bar-tags')).toBeNull();
      expect(columnOf(container)).toEqual([bar, screen.getByRole('heading')]);
    });
  });

  it('should title a movie or a show with no variant', () => {
    render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });

    expect(screen.getByRole('heading', { level: 1 })).not.toHaveAttribute(
      'data-variant',
    );
  });

  it('should link the title, and not its year, to the page given', () => {
    render(SummaryHero, {
      props: {
        backdrop: BACKDROP,
        title: 'Top Gun: Maverick',
        titleHref: '/movies/top-gun-maverick-2022',
        year: 2022,
      },
    });

    const link = within(screen.getByRole('heading', { level: 1 }))
      .getByRole('link');
    expect(link).toHaveTextContent(/^Top Gun: Maverick$/);
    expect(link).toHaveAttribute('href', '/movies/top-gun-maverick-2022');
  });

  it('should leave the title unlinked when no page is given', () => {
    render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022, crumbs: CRUMBS },
    });

    expect(
      within(screen.getByRole('heading', { level: 1 })).queryByRole('link'),
    ).toBeNull();
  });

  describe('an episode', () => {
    // The part is drawn over the link's focus ring, whose edge would cover any text beside it.
    it('should link the episode number with its title, all in one part that leaves the names of the link and the heading as they are', () => {
      render(SummaryHero, {
        props: {
          backdrop: BACKDROP,
          title: 'The Arrival',
          titleHref: '/shows/from/seasons/4/episodes/1',
          sxe: '4x01',
          year: 2026,
        },
      });

      const heading = screen.getByRole('heading', { level: 1 });
      const link = within(heading).getByRole('link');
      expect(link).toHaveTextContent(/^4x01 The Arrival$/);
      expect(link).toHaveAttribute('href', '/shows/from/seasons/4/episodes/1');
      expect(link.children).toHaveLength(1);
      expect(link.firstElementChild).toHaveClass('hero-link-text');
      expect(link.firstElementChild?.textContent).toBe(link.textContent);
      expect(link).toHaveAccessibleName('4x01 The Arrival');
      expect(heading).toHaveAccessibleName('4x01 The Arrival 2026');
    });

    it('should title the page with the episode number before its title', () => {
      render(SummaryHero, {
        props: {
          backdrop: BACKDROP,
          title: 'The Arrival',
          sxe: '4x01',
          year: 2026,
        },
      });

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent(/^4x01 The Arrival 2026$/);
      expect(heading).toHaveAttribute('data-variant', 'episode');
    });

    it('should mark the episode title for its own style', () => {
      render(SummaryHero, {
        props: {
          backdrop: BACKDROP,
          title: 'The Arrival',
          sxe: '4x01',
          year: 2026,
        },
      });

      expect(screen.getByText('The Arrival')).toHaveClass('hero-title-main');
    });
  });

  it('should render the poster in the title block when given', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022, poster },
    });

    const slot = container.querySelector('.hero-mobile-poster');
    expect(slot).toHaveTextContent('FROM poster');
    expect(slot?.closest('.hero-title-block')).not.toBeNull();
  });

  it('should render no poster slot without a poster', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });

    expect(container.querySelector('.hero-mobile-poster')).toBeNull();
  });

  it('should render the ratings bar at the foot of the hero, outside the title block', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022, ratings },
    });

    const slot = container.querySelector('.hero-ratings');
    expect(slot).toHaveTextContent('FROM ratings');
    expect(slot?.closest('.hero-title-block')).toBeNull();
    expect(slot?.parentElement).toHaveClass('trakt-summary-hero');
  });

  it('should render no ratings slot without a ratings bar', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });

    expect(container.querySelector('.hero-ratings')).toBeNull();
  });

  // The title and the shade drop into the bar's place.
  it('should leave a hero without a ratings bar unmarked', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });

    expect(container.querySelector('.trakt-summary-hero'))
      .not.toHaveClass('has-ratings');
  });

  it('should mark the hero as holding a ratings bar', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022, ratings },
    });

    expect(container.querySelector('.trakt-summary-hero'))
      .toHaveClass('has-ratings');
  });

  it('should render the neighbour links over the hero, outside the title block', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022, neighbours },
    });

    const slot = container.querySelector('.hero-neighbours');
    expect(slot).toHaveTextContent('Previous season');
    expect(slot?.closest('.hero-title-block')).toBeNull();
    expect(slot?.parentElement).toHaveClass('trakt-summary-hero');
  });

  it('should render no neighbours slot without neighbour links', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });

    expect(container.querySelector('.hero-neighbours')).toBeNull();
  });

  it('should render the backdrop at the hero position', () => {
    const { container } = render(SummaryHero, {
      props: { backdrop: BACKDROP, title: 'FROM', year: 2022 },
    });
    const backdrop = container.querySelector('img');

    expect(backdrop).toHaveAttribute('src', BACKDROP);
    expect(backdrop).toHaveAttribute('data-position', 'hero');
  });
});

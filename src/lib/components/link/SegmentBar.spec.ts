import { glyphSnippet } from '#test/beds/buttons/glyphSnippet.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SegmentBar from './SegmentBar.svelte';

const LINKS = [
  { href: '/shows/silo', label: 'Silo' },
  { href: '/shows/silo/seasons/1', label: 'Season 1' },
] as const;

const bar = () => screen.getByRole('navigation', { name: 'Breadcrumb' });

describe('component: SegmentBar', () => {
  it('should link each segment in order, a slash hidden from assistive technology between them', () => {
    render(SegmentBar, { props: { label: 'Breadcrumb', links: LINKS } });

    const links = within(bar()).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')]))
      .toEqual([
        ['Silo', '/shows/silo'],
        ['Season 1', '/shows/silo/seasons/1'],
      ]);
    expect(bar()).toHaveTextContent(/^Silo\s?\/\s?Season 1$/);
    expect(within(bar()).getByText('/')).toHaveAttribute('aria-hidden', 'true');
  });

  it('should put no slash beside a lone link', () => {
    render(SegmentBar, {
      props: { label: 'Breadcrumb', links: LINKS.slice(0, 1) },
    });

    expect(bar()).toHaveTextContent(/^Silo$/);
  });

  it('should lead with the current page as plain text, and no slash after it', () => {
    render(SegmentBar, {
      props: { label: 'Breadcrumb', current: 'Lists', links: LINKS },
    });

    const current = within(bar()).getByText('Lists');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current.closest('a')).toBeNull();
    expect(bar()).toHaveTextContent(/^Lists\s?Silo\s?\/\s?Season 1$/);
  });

  it('should mark a current part that is no page as the current one of its set', () => {
    render(SegmentBar, {
      props: {
        label: 'Breadcrumb',
        current: 'Acting',
        currentAs: 'true',
        links: LINKS,
      },
    });

    expect(within(bar()).getByText('Acting'))
      .toHaveAttribute('aria-current', 'true');
  });

  it('should show a segment with no address as plain text, a slash before it', () => {
    render(SegmentBar, {
      props: {
        label: 'Breadcrumb',
        links: [{ href: '/movies/heretic-2024', label: 'Heretic' }, {
          label: '2024',
        }],
      },
    });

    expect(within(bar()).getAllByRole('link').map((link) => link.textContent))
      .toEqual(['Heretic']);
    expect(within(bar()).getByText('2024')).not.toHaveAttribute('aria-current');
    expect(bar()).toHaveTextContent(/^Heretic\s?\/\s?2024$/);
  });

  it('should show two segments of one label', () => {
    render(SegmentBar, {
      props: {
        label: 'Breadcrumb',
        links: [{ href: '/movies/1917', label: '1917' }, { label: '1917' }],
      },
    });

    expect(bar()).toHaveTextContent(/^1917\s?\/\s?1917$/);
  });

  it('should mark no page as current when none is given', () => {
    const { container } = render(SegmentBar, {
      props: { label: 'Breadcrumb', links: LINKS },
    });

    expect(container.querySelector('[aria-current]')).toBeNull();
  });

  it.each([
    { name: 'the first link alone', current: undefined, cut: ['Silo'] },
    {
      name: 'the current page and the first link',
      current: 'Shout by User 1',
      cut: ['Shout by User 1', 'Silo'],
    },
  ])(
    'should shorten $name, and no link after it',
    ({ current, cut }) => {
      const { container } = render(SegmentBar, {
        props: { label: 'Breadcrumb', current, links: LINKS },
      });

      expect(
        [...container.querySelectorAll('.ellipsis')].map((segment) =>
          segment.textContent
        ),
      ).toEqual(cut);
    },
  );

  it('should end with the content given, after the navigation and outside it', () => {
    const { container } = render(SegmentBar, {
      props: { label: 'Breadcrumb', links: LINKS, end: glyphSnippet },
    });

    const end = assertDefined(
      container.querySelector<SVGElement>('.glyph'),
    );
    expect(follows(bar(), end)).toBe(true);
    expect(bar()).not.toContainElement(end);
  });

  it('should frame the content given alone, with no navigation, when there is no page to name', () => {
    const { container } = render(SegmentBar, {
      props: { label: 'Breadcrumb', links: [], end: glyphSnippet },
    });

    expect(screen.queryByRole('navigation')).toBeNull();
    expect(container.querySelector('.trakt-segment-bar > .glyph'))
      .not.toBeNull();
  });
});

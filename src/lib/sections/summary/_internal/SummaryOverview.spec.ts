import { follows } from '#test/beds/dom/follows.ts';
import { paragraphSnippet } from '#test/beds/text/paragraphSnippet.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SummaryOverview from './SummaryOverview.svelte';

const OVERVIEW = 'Two young missionaries are forced to prove their faith.';
const text = paragraphSnippet(OVERVIEW);
const TRAILER = 'https://youtube.com/watch?v=jpWUOxRozZg';
const ROWS = [
  {
    key: 'genres',
    label: 'Genres',
    values: [{ key: 'horror', text: 'Horror' }],
  },
];

describe('SummaryOverview', () => {
  it('should show the tagline above the overview', () => {
    render(SummaryOverview, {
      props: { tagline: 'Believe in something.', text },
    });

    const tagline = screen.getByText('Believe in something.');
    const overview = screen.getByText(OVERVIEW);

    expect(follows(tagline, overview)).toBe(true);
  });

  it('should leave out an empty tagline', () => {
    const { container } = render(SummaryOverview, {
      props: { tagline: '', text },
    });

    expect(container.querySelector('.overview-tagline')).toBeNull();
  });

  it('should clamp the text given', () => {
    const { container } = render(SummaryOverview, { props: { text } });

    expect(container.querySelector('.trakt-clamped-text')).toContainElement(
      screen.getByText(OVERVIEW),
    );
  });

  it('should leave the text out without one', () => {
    const { container } = render(SummaryOverview, { props: { rows: ROWS } });

    expect(container.querySelector('.trakt-clamped-text')).toBeNull();
  });

  it('should set the stats rows first and the trailer last', () => {
    render(SummaryOverview, {
      props: {
        rows: ROWS,
        tagline: 'Believe in something.',
        text,
        trailer: TRAILER,
      },
    });

    const rows = screen.getByText('Genres');
    const tagline = screen.getByText('Believe in something.');
    const overview = screen.getByText(OVERVIEW);
    const trailer = screen.getByRole('link', { name: 'Trailer' });

    expect(follows(rows, tagline)).toBe(true);
    expect(follows(tagline, overview)).toBe(true);
    expect(follows(overview, trailer)).toBe(true);
  });

  it('should leave out the trailer when there is none', () => {
    render(SummaryOverview, { props: { text, trailer: null } });

    expect(screen.queryByRole('link', { name: 'Trailer' })).toBeNull();
  });
});

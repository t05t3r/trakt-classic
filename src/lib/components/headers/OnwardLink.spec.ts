import { MOVIE_COMMENTS_PATH } from '#mocks/data/navigation/MOVIE_COMMENTS_PATH.ts';
import { expectDirectionalIcon } from '#test/beds/direction/expectDirectionalIcon.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OnwardLink from './OnwardLink.svelte';

describe('component: OnwardLink', () => {
  it('should hold its words and its arrow in one link, named by its words', () => {
    render(OnwardLink, {
      props: {
        href: MOVIE_COMMENTS_PATH,
        label: 'All 81 comments',
      },
    });

    const link = screen.getByRole('link', { name: 'All 81 comments' });
    const arrow = link.querySelector('svg');

    expect(link).toHaveAttribute('href', MOVIE_COMMENTS_PATH);
    expect(arrow).toHaveClass('tabler-icon-circle-chevron-right');
    expectDirectionalIcon(arrow);
  });
});

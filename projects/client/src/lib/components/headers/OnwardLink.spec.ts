import { expectDirectionalIcon } from '$test/beds/direction/expectDirectionalIcon.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OnwardLink from './OnwardLink.svelte';

describe('component: OnwardLink', () => {
  it('should hold its words and its arrow in one link, named by its words', () => {
    render(OnwardLink, {
      props: {
        href: '/movies/heretic-2024/comments',
        label: 'All 81 comments',
      },
    });

    const link = screen.getByRole('link', { name: 'All 81 comments' });
    const arrow = link.querySelector('svg');

    expect(link).toHaveAttribute('href', '/movies/heretic-2024/comments');
    expect(arrow).toHaveClass('tabler-icon-circle-chevron-right');
    expectDirectionalIcon(arrow);
  });
});

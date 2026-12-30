import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import UserRatingCorner from './UserRatingCorner.svelte';

const TARGET = { type: 'movie', id: MovieHereticMappedMock.id } as const;

describe('component: UserRatingCorner', () => {
  it('should set the rating in a corner of the default size', async () => {
    renderComponent(UserRatingCorner, { props: { target: TARGET } });

    expect(await screen.findByRole('img', { name: /^Your rating: / }))
      .not.toHaveAttribute('data-size');
  });

  it('should hand its size to the corner', async () => {
    renderComponent(UserRatingCorner, {
      props: { target: TARGET, size: 'sm' },
    });

    expect(await screen.findByRole('img', { name: /^Your rating: / }))
      .toHaveAttribute('data-size', 'sm');
  });
});

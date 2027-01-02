import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import UserRatingCorner from './UserRatingCorner.svelte';

describe('component: UserRatingCorner', () => {
  it('should set the rating in a corner of the default size', async () => {
    renderComponent(UserRatingCorner, { props: { target: HERETIC } });

    expect(await screen.findByRole('img', { name: /^Your rating: / })).not.toHaveAttribute(
      'data-size',
    );
  });

  it('should hand its size to the corner', async () => {
    renderComponent(UserRatingCorner, {
      props: { target: HERETIC, size: 'sm' },
    });

    expect(await screen.findByRole('img', { name: /^Your rating: / })).toHaveAttribute(
      'data-size',
      'sm',
    );
  });
});

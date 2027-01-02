import { USER_STATS_URL } from '#mocks/data/users/USER_STATS_URL.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import StatsStrip from './StatsStrip.svelte';

describe('component: StatsStrip', () => {
  it('should read each figure with its unit', async () => {
    renderComponent(StatsStrip, { props: {} });

    for (const name of ['4,900 episodes', '5,200 plays', 'of 269 shows']) {
      expect(await screen.findByRole('link', { name })).toBeVisible();
    }
    expect(screen.queryByText('–')).toBeNull();
  });

  it('should show a dash for each figure that failed to load, its unit read alone', async () => {
    failOnce(USER_STATS_URL);
    renderComponent(StatsStrip, { props: {} });

    const links = await screen.findAllByRole('link');

    expect(screen.getAllByText('–')).toHaveLength(7);
    [
      'watched',
      'episodes',
      'plays',
      'of shows',
      'watched movies ( plays)',
    ].forEach((name, index) =>
      expect(links.at(index)).toHaveAccessibleName(name)
    );
    expect(links).toHaveLength(5);
  });
});

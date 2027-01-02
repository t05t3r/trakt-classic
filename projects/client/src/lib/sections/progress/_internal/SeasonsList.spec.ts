import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnersOf } from '$test/beds/feedback/pendingSpinnersOf.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SeasonsList from './SeasonsList.svelte';

describe('component: SeasonsList', () => {
  it('should show one spinner alone while the seasons load, though the hidden seasons failed', () => {
    const { container } = renderComponent(SeasonsList, {
      props: {
        show: ShowSiloMappedMock,
        canHide: true,
        expansion: new Set<number>(),
        onexpansion: NOOP_FN,
        seasons: valueObservable(LOADING_STATUS),
        hiddenRead: valueObservable(FAILED_STATUS),
        isUpdating: false,
        onhide: NOOP_FN,
        onunhide: () => Promise.resolve(true),
      },
    });

    expect(pendingSpinnersOf(container)).toHaveLength(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

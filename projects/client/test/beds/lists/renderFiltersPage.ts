import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { ITEM_ID } from '$lib/features/view-params/ITEM_ID.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { filtersPath } from '$test/beds/lists/filtersPath.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import type { Component } from 'svelte';

type RenderFiltersPageParams =
  | { filters?: string; search?: string; follows?: never; show?: never }
  // page.url then follows each replace from `search`, the one that sets the show included.
  | { filters?: string; search?: `?${string}`; follows: true; show?: number };

const useShowParam = () => useViewParam({ show: ITEM_ID });

export function renderFiltersPage(
  page: Component<{ filters: string }>,
  path: `/${string}`,
) {
  return async (
    { filters = '', search, follows, show }: RenderFiltersPageParams = {},
  ) => {
    const at = filtersPath(path, filters);
    if (follows) {
      followNavigations(at, search);
    } else {
      openAt(`${at}${search ?? ''}`);
    }
    // One store for every set of the render; only a page that follows its replaces reads them.
    const showParam = follows ? await renderStore(useShowParam) : undefined;
    const setShow = async (id: number | null) => {
      const param = assertDefined(
        showParam,
        'setShow needs a page rendered with follows',
      );
      await param.set({ show: id === null ? null : String(id) });
    };
    if (show !== undefined) await setShow(show);
    const { container, rerender, userLoaded, hooks } = renderComponent(page, {
      props: { filters },
      factory: () => ({
        waitForLateRequests: useWaitForLateRequests(),
        invalidate: useInvalidator().invalidate,
      }),
    });
    await userLoaded;
    const { waitForLateRequests, invalidate } = await hooks;

    return { container, rerender, setShow, waitForLateRequests, invalidate };
  };
}

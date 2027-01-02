import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { filtersPath } from '$test/beds/lists/filtersPath.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import type { Observable } from 'rxjs';
import type { Component } from 'svelte';

type FiltersToolbarParams<Params, Props> = {
  path: `/${string}`;
  useParams: (filters: Observable<string>) => Params;
  // Called on each render, so a store among the props is the render's own.
  defaults: (params: Params) => NoInfer<Props>;
};

type FiltersToolbarScreen<Props> =
  & Partial<Omit<Props, 'params'>>
  & { filters?: string; search?: string };

export function renderFiltersToolbar<
  Params,
  Props extends Record<string, unknown> & { params: Params },
>(
  toolbar: Component<Props>,
  { path, useParams, defaults }: FiltersToolbarParams<Params, Props>,
) {
  return async (
    { filters = '', search = '', ...props }: FiltersToolbarScreen<Props> = {},
  ) => {
    openAt(`${filtersPath(path, filters)}${search}`);
    const params = await renderStore(() => useParams(valueObservable(filters)));
    const toolbarProps: Props = { ...defaults(params), ...props };
    const rendered = renderComponent(toolbar, { props: toolbarProps });
    await rendered.userLoaded;

    return { ...rendered, props: toolbarProps };
  };
}

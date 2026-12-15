import { render } from '@testing-library/svelte';
import type { Component } from 'svelte';
import ComponentTestBed from '$test/beds/component/ComponentTestBed.svelte';

type RenderComponentProps<T extends Record<string, unknown>, F> = {
  props: T;
  factory?: () => F;
};

export function renderComponent<T extends Record<string, unknown>, F = never>(
  component: Component<T>,
  { props, factory }: RenderComponentProps<NoInfer<T>, F>,
) {
  const userLoaded = Promise.withResolvers<void>();
  // Never settles without a factory.
  const hooks = Promise.withResolvers<F>();
  const result = render(ComponentTestBed, {
    props: {
      component,
      componentProps: props,
      run: factory && (() => hooks.resolve(factory())),
      onUserLoaded: userLoaded.resolve,
    },
  });

  return {
    ...result,
    userLoaded: userLoaded.promise,
    hooks: hooks.promise,
    rerender: (nextProps: T) => result.rerender({ componentProps: nextProps }),
  };
}

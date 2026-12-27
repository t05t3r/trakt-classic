import CommentFormsProvider from '$test/beds/comments/CommentFormsProvider.svelte';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import type { Component } from 'svelte';

type BelowCommentFormsParams<T, F> = {
  props: T;
  factory?: () => F;
};

// `renderComponent` for a part of the comments, inside a container that makes their forms.
export function renderBelowCommentForms<
  T extends Record<string, unknown>,
  F = never,
>(
  component: Component<T>,
  { props, factory }: BelowCommentFormsParams<NoInfer<T>, F>,
) {
  const toProviderProps = (componentProps: T) => ({
    component: component as Component<Record<string, unknown>>,
    componentProps,
  });
  const result = renderComponent(CommentFormsProvider, {
    props: toProviderProps(props),
    factory,
  });

  return {
    ...result,
    rerender: (nextProps: T) => result.rerender(toProviderProps(nextProps)),
  };
}

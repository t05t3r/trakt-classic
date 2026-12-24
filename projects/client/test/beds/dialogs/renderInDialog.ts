import DialogHost from '$test/beds/dialogs/_internal/DialogHost.svelte';
import { render } from '@testing-library/svelte';
import type { Component } from 'svelte';

export function renderInDialog<T extends Record<string, unknown>>(
  content: Component<T>,
  contentProps: NoInfer<T>,
) {
  return render(DialogHost<T>, { props: { content, contentProps } });
}

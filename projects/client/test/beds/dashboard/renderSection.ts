import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import type { Component } from 'svelte';

interface RenderSectionParams {
  component: Component<Record<string, never>>;
  name: string;
}

interface RenderedSection<F> {
  region: HTMLElement;
  hooks: F;
}

export function renderSection(
  params: RenderSectionParams,
): Promise<HTMLElement>;
export function renderSection<F>(
  params: RenderSectionParams & { factory: () => F },
): Promise<RenderedSection<F>>;

export async function renderSection<F>(
  { component, name, factory }: RenderSectionParams & { factory?: () => F },
): Promise<HTMLElement | RenderedSection<F>> {
  const { userLoaded, hooks } = renderComponent(component, {
    props: {},
    factory,
  });
  await userLoaded;
  const region = await screen.findByRole('region', { name });
  if (!factory) return region;

  return { region, hooks: await hooks };
}

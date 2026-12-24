import { screen } from '@testing-library/svelte';

export function findBreadcrumb(): Promise<HTMLElement> {
  return screen.findByRole('navigation', { name: 'Breadcrumb' });
}

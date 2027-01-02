import { within } from '@testing-library/svelte';

// The poster link of Devs, which the default user dropped, once its card says when.
export function findDroppedDevs(
  container: HTMLElement = document.body,
): Promise<HTMLElement> {
  return within(container).findByRole('link', {
    name: 'Devs Dropped on 1 Feb 2024 12:00',
  });
}

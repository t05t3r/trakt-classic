import { mountElement } from '$test/beds/dom/mountElement.ts';
import { vi } from 'vitest';

export function mountForm() {
  const form = mountElement('form');
  form.id = 'mounted-form';
  const onsubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  form.addEventListener('submit', onsubmit);

  return { form, onsubmit };
}

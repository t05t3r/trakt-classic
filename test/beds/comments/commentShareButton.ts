import { within } from '@testing-library/svelte';
import { commentCard } from './commentCard.ts';

export function commentShareButton(id: number): HTMLElement {
  return within(commentCard(id)).getByRole('button', { name: 'Share' });
}

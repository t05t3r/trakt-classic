import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { within } from '@testing-library/svelte';
import { expect } from 'vitest';

export function expectTagAfterBreadcrumb(
  breadcrumb: HTMLElement,
  text: string,
): HTMLElement {
  const bar = assertDefined(breadcrumb.closest<HTMLElement>('.hero-bar'));
  const tag = within(bar).getByText(text);

  expect(follows(breadcrumb, tag)).toBe(true);
  expect(breadcrumb).not.toContainElement(tag);

  return tag;
}

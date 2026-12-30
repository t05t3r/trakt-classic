import type { WatchedFigure } from '$lib/features/people/stores/usePersonCredits.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import WatchedBox from './WatchedBox.svelte';

function renderBox(figure: WatchedFigure) {
  const { container } = render(WatchedBox, { props: { figure } });

  return {
    box: assertDefined(container.querySelector('.watched-box')),
    fill: container.querySelector<HTMLElement>('.watched-box-fill'),
  };
}

describe('component: WatchedBox', () => {
  it('should show the share watched, rounded down, over its figures', () => {
    const { box, fill } = renderBox({ kind: 'ready', total: 192, watched: 7 });

    expect(box).toHaveClass('has-watched');
    expect(box).toHaveAttribute('aria-busy', 'false');
    expect(box.textContent).toMatch(/^\s*3%\s+Watched\s+7 \/ 192 items\s*$/);
    expect(fill?.style.getPropertyValue('--watched-share'))
      .toBe(String(7 / 192));
  });

  it('should group the digits of a large count', () => {
    const { box } = renderBox({ kind: 'ready', total: 1234, watched: 1100 });

    expect(box).toHaveTextContent('89% Watched 1,100 / 1,234 items');
  });

  it('should stay plain with none watched', () => {
    const { box, fill } = renderBox({ kind: 'ready', total: 192, watched: 0 });

    expect(box).not.toHaveClass('has-watched');
    expect(box).toHaveTextContent('0% Watched 0 / 192 items');
    expect(fill?.style.getPropertyValue('--watched-share')).toBe('0');
  });

  it('should show the total alone while the watch history loads', () => {
    const { box, fill } = renderBox({ kind: 'loading', total: 192 });

    expect(box).not.toHaveClass('has-watched');
    expect(box).toHaveAttribute('aria-busy', 'true');
    expect(pendingSpinnerOf(box)).toBeInTheDocument();
    expect(box.textContent?.trim()).toMatch(/^Watched\s+192 items$/);
    expect(fill).toBeNull();
  });

  it('should show no figure while the credits load', () => {
    const { box } = renderBox({ kind: 'loading' });

    expect(pendingSpinnerOf(box)).toBeInTheDocument();
    expect(box.textContent?.trim()).toBe('Watched');
  });

  it('should hold nothing to press', () => {
    const { box } = renderBox({ kind: 'ready', total: 192, watched: 7 });

    expect(box.querySelector('button, a')).toBeNull();
  });
});

import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import FilterBanner from './FilterBanner.svelte';
import type { FilterBannerProps } from './FilterBannerProps.ts';

const marked = (name: string) =>
  createRawSnippet(() => ({ render: () => `<span class="${name}"></span>` }));

const renderBanner = (props: Partial<FilterBannerProps> = {}) =>
  render(FilterBanner, {
    props: {
      line: 'Displaying this movie',
      name: 'Heretic',
      clearLabel: 'Back to full history',
      onClear: vi.fn(),
      ...props,
    },
  });

const part = (container: HTMLElement, name: string) =>
  assertDefined(container.querySelector<HTMLElement>(`.${name}`));

describe('component: FilterBanner', () => {
  it('should show the line, then the name', () => {
    const { container } = renderBanner();

    const line = screen.getByText('Displaying this movie');
    const name = part(container, 'banner-name');

    expect(name).toHaveTextContent(/^Heretic$/);
    expect(follows(line, name)).toBe(true);
  });

  it('should head the banner with the name alone, a level under its section', () => {
    renderBanner({ after: marked('after') });

    const name = screen.getByRole('heading', { level: 3 });
    expect(name).toHaveAccessibleName('Heretic');
    expect(name.querySelector('.after')).toBeNull();
  });

  it('should show the line alone without a name', () => {
    const { container } = renderBanner({ name: undefined });

    expect(screen.getByText('Displaying this movie')).toBeVisible();
    expect(container.querySelector('.banner-name')).toBeNull();
  });

  it('should place the image before the line, and the other parts around the name', () => {
    const { container } = renderBanner({
      image: marked('image'),
      above: marked('above'),
      after: marked('after'),
      below: marked('below'),
    });

    const line = screen.getByText('Displaying this movie');
    const name = part(container, 'banner-name');

    expect(follows(part(container, 'image'), line)).toBe(true);
    expect(follows(line, part(container, 'above'))).toBe(true);
    expect(follows(part(container, 'above'), name)).toBe(true);
    expect(name.parentElement).toContainElement(part(container, 'after'));
    expect(follows(name, part(container, 'after'))).toBe(true);
    expect(follows(part(container, 'after'), part(container, 'below')))
      .toBe(true);
  });

  it('should clear the filter from the X its label names', async () => {
    const onClear = vi.fn();
    renderBanner({ onClear });

    await userEvent.click(
      screen.getByRole('button', { name: 'Back to full history' }),
    );

    expect(onClear).toHaveBeenCalledOnce();
  });

  it('should put the X after the text', () => {
    const { container } = renderBanner({ below: marked('below') });

    expect(
      follows(
        part(container, 'below'),
        screen.getByRole('button', { name: 'Back to full history' }),
      ),
    ).toBe(true);
  });
});

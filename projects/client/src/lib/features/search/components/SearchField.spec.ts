import { follows } from '$test/beds/dom/follows.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchField from './SearchField.svelte';

const field = () => screen.getByRole('searchbox', { name: 'Search' });

const queryClear = () => screen.queryByRole('button', { name: 'Clear' });

describe('component: SearchField', () => {
  it('should be a named search input with its placeholder', () => {
    render(SearchField);

    expect(field()).toHaveAttribute('type', 'search');
    expect(field())
      .toHaveAttribute('placeholder', "Is it me you're looking for?");
  });

  it('should hide its search glyph from assistive technology', () => {
    const { container } = render(SearchField);

    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('should show its value and hand back what is typed and its input', async () => {
    const onValue = vi.fn();
    const onInput = vi.fn();
    render(SearchField, {
      props: {
        get value() {
          return 'sil';
        },
        set value(value) {
          onValue(value);
        },
        get input() {
          return undefined;
        },
        set input(input) {
          onInput(input);
        },
      },
    });

    expect(field()).toHaveValue('sil');
    expect(onInput).toHaveBeenLastCalledWith(field());

    await userEvent.type(field(), 'o');

    expect(onValue).toHaveBeenLastCalledWith('silo');
  });

  it('should spread the rest of its props on the input', () => {
    render(SearchField, { props: { name: 'query', autocomplete: 'off' } });

    expect(field()).toHaveAttribute('name', 'query');
    expect(field()).toHaveAttribute('autocomplete', 'off');
  });

  it('should show a Clear pill after its input, with room for it, only while it holds text', async () => {
    const { container } = render(SearchField);
    const root = container.querySelector('.trakt-search-field');
    expect(queryClear()).not.toBeInTheDocument();
    expect(root).not.toHaveClass('has-clear');

    await userEvent.type(field(), 's');

    const clear = screen.getByRole('button', { name: 'Clear' });
    expect(clear).toHaveTextContent('Clear');
    expect(follows(field(), clear)).toBe(true);
    expect(root).toHaveClass('has-clear');

    await userEvent.clear(field());

    expect(queryClear()).not.toBeInTheDocument();
    expect(root).not.toHaveClass('has-clear');
  });

  it('should empty on its Clear, which submits no form and leaves the focus in it', async () => {
    const onsubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    const form = mountElement('form');
    form.addEventListener('submit', onsubmit);
    render(SearchField, { target: form, props: { value: 'silo' } });

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(onsubmit).not.toHaveBeenCalled();
  });
});

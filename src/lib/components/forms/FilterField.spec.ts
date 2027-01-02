import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import FilterField from './FilterField.svelte';

const field = () => screen.getByRole('textbox', { name: 'Filter lists' });

describe('component: FilterField', () => {
  it('should draw a text field with a search glyph and the attributes it is given', () => {
    const { container } = render(FilterField, {
      'aria-label': 'Filter lists',
      placeholder: 'Filter lists',
    });

    expect(field()).toHaveAttribute('type', 'text');
    expect(field()).toHaveAttribute('placeholder', 'Filter lists');
    expect(field()).toHaveValue('');
    expect(glyphClasses(container)).toEqual([
      expect.stringContaining('tabler-icon-search'),
    ]);
  });

  it('should bind its text and its input', async () => {
    const bound: { value: string; input?: HTMLInputElement } = {
      value: 'heist',
    };
    render(FilterField, {
      'aria-label': 'Filter lists',
      get value() {
        return bound.value;
      },
      set value(next) {
        bound.value = next;
      },
      get input() {
        return bound.input;
      },
      set input(next) {
        bound.input = next;
      },
    });
    expect(field()).toHaveValue('heist');

    await userEvent.type(field(), ' movies');

    expect(bound.value).toBe('heist movies');
    expect(bound.input).toBe(field());
  });
});

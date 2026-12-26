import { mountElement } from '$test/beds/dom/mountElement.ts';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { holdPressedFocus } from './holdPressedFocus.ts';

// The attachment's cleanup runs as Svelte runs it, once the control has left.
function holdControl() {
  const control = mountElement('button');
  const fallback = mountElement('section');
  const other = mountElement('button');
  const release = holdPressedFocus(() => fallback)(control);

  return {
    control,
    fallback,
    other,
    leave: () => {
      control.remove();
      release?.();
    },
  };
}

describe('util: holdPressedFocus', () => {
  it('should hand the focus to the fallback when a pressed control leaves', async () => {
    const { control, fallback, leave } = holdControl();

    control.focus();
    await userEvent.keyboard('{Enter}');
    leave();

    expect(fallback).toHaveFocus();
  });

  it('should hand it on after a click that left the focus on the body, as in Safari', () => {
    const { control, fallback, leave } = holdControl();

    control.click();
    expect(document.body).toHaveFocus();
    leave();

    expect(fallback).toHaveFocus();
  });

  it('should remember the press before the control acts on it', () => {
    const { control, fallback, leave } = holdControl();
    control.addEventListener('click', leave);

    control.click();

    expect(fallback).toHaveFocus();
  });

  it('should leave the focus where it moved after the press', () => {
    const { control, fallback, other, leave } = holdControl();

    control.click();
    other.focus();
    leave();

    expect(other).toHaveFocus();
    expect(fallback).not.toHaveAttribute('tabindex');
  });

  it('should leave the focus alone when the control leaves unpressed', () => {
    const { control, fallback, leave } = holdControl();

    control.focus();
    leave();

    expect(document.body).toHaveFocus();
    expect(fallback).not.toHaveAttribute('tabindex');
  });
});

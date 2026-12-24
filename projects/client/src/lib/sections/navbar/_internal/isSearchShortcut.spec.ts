import { mountElement } from '$test/beds/dom/mountElement.ts';
import { describe, expect, it } from 'vitest';
import { isSearchShortcut } from './isSearchShortcut.ts';

function pressOn(target: HTMLElement, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key: '/',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

function mountInside(attribute: string, value: string) {
  const outer = mountElement('div');
  outer.setAttribute(attribute, value);
  return mountElement('button', outer);
}

describe('util: isSearchShortcut', () => {
  it('should take a slash pressed on the page', () => {
    expect(isSearchShortcut(pressOn(document.body))).toBe(true);
  });

  it('should take a slash typed with Shift, as some layouts need', () => {
    expect(isSearchShortcut(pressOn(document.body, { shiftKey: true })))
      .toBe(true);
  });

  it('should take a slash pressed on a button outside any menu', () => {
    expect(isSearchShortcut(pressOn(mountElement('button')))).toBe(true);
  });

  it('should take a slash pressed inside text marked as not editable', () => {
    expect(isSearchShortcut(pressOn(mountInside('contenteditable', 'false'))))
      .toBe(true);
  });

  it('should ignore any other key', () => {
    expect(isSearchShortcut(pressOn(document.body, { key: '7' }))).toBe(false);
  });

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)(
    'should ignore a slash pressed with %s',
    (modifier) => {
      expect(isSearchShortcut(pressOn(document.body, { [modifier]: true })))
        .toBe(false);
    },
  );

  it('should ignore a slash the page already handled', () => {
    const event = pressOn(document.body);
    event.preventDefault();

    expect(isSearchShortcut(event)).toBe(false);
  });

  it.each(['input', 'textarea', 'select'] as const)(
    'should ignore a slash typed into: %s',
    (tag) => {
      expect(isSearchShortcut(pressOn(mountElement(tag)))).toBe(false);
    },
  );

  it.each(
    [
      { place: 'editable text', attribute: 'contenteditable', value: '' },
      { place: 'an open dialog', attribute: 'role', value: 'dialog' },
      { place: 'an open menu', attribute: 'role', value: 'menu' },
    ],
  )('should ignore a slash pressed inside $place', ({ attribute, value }) => {
    expect(isSearchShortcut(pressOn(mountInside(attribute, value)))).toBe(
      false,
    );
  });
});

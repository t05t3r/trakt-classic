import { firstTabbable } from '#lib/utils/focus/firstTabbable.ts';
import type { Attachment } from 'svelte/attachments';
import type { Hint } from './Hint.ts';

type ReadHint = () => Hint | undefined;

const hints = new WeakMap<Element, ReadHint>();
let shown = $state.raw<HTMLElement | null>(null);
// The same element, since a teardown reads a `$state` changed with it at its old value.
let live: HTMLElement | null = null;

function setShown(element: HTMLElement | null): void {
  live = element;
  shown = element;
}

// Gives an element a tooltip, while `read` returns one.
export function hint(read: ReadHint): Attachment<HTMLElement> {
  return (element) => {
    hints.set(element, read);

    return () => {
      hints.delete(element);
      hideHint(element);
    };
  };
}

export function readHint(element: Element): Hint | undefined {
  return hints.get(element)?.();
}

// What the tooltip describes and whose keyboard focus opens it: the link inside, where the hint asks for it,
// since the hinted element may have no role.
export function toDescribed(element: HTMLElement): HTMLElement {
  if (!readHint(element)?.opensOnFocusWithin) return element;

  return firstTabbable(element) ?? element;
}

export function closestHinted(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  if (target instanceof HTMLElement && readHint(target)) return target;

  return closestHinted(target.parentElement);
}

export function shownHinted(): HTMLElement | null {
  return shown;
}

export function showHint(element: HTMLElement): void {
  setShown(element);
}

export function hideHint(element: HTMLElement): void {
  if (live === element) setShown(null);
}

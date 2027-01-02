import { attachTo } from '#test/beds/svelte/attachTo.svelte.ts';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clickOutside } from './clickOutside.ts';

describe('clickOutside', () => {
  let node: HTMLElement;

  beforeEach(() => {
    node = document.createElement('div');
    document.body.appendChild(node);
  });

  afterEach(() => {
    document.body.removeChild(node);
  });

  it('should dispatch clickoutside event when clicking outside element', () => {
    let eventFired = false;
    node.addEventListener('clickoutside', () => {
      eventFired = true;
    });

    attachTo(node, clickOutside);
    document.body.click();

    expect(eventFired).toBe(true);
  });

  it('should NOT dispatch clickoutside event when clicking inside element', () => {
    let eventFired = false;
    node.addEventListener('clickoutside', () => {
      eventFired = true;
    });

    const childNode = document.createElement('div');
    node.appendChild(childNode);

    attachTo(node, clickOutside);
    childNode.click();

    expect(eventFired).toBe(false);
  });

  it('should clean up event listeners when detached', () => {
    let eventFired = false;
    node.addEventListener('clickoutside', () => {
      eventFired = true;
    });

    attachTo(node, clickOutside)();
    document.body.click();

    expect(eventFired).toBe(false);
  });

  it('should dispatch on a window resize event ', () => {
    let eventFired = false;
    node.addEventListener('clickoutside', () => {
      eventFired = true;
    });

    attachTo(node, clickOutside);
    globalThis.window.dispatchEvent(new Event('resize'));

    expect(eventFired).toBe(true);
  });

  it('should dispatch on a window scroll event ', () => {
    let eventFired = false;
    node.addEventListener('clickoutside', () => {
      eventFired = true;
    });

    attachTo(node, clickOutside);
    globalThis.window.dispatchEvent(new Event('scroll'));

    expect(eventFired).toBe(true);
  });
});

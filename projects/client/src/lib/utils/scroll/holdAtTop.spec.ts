import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { ELEMENT_TOP } from '$test/beds/scroll/ELEMENT_TOP.ts';
import { stubElementScroll } from '$test/beds/scroll/stubElementScroll.ts';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { holdAtTop } from './holdAtTop.ts';

// Counts each run of a handler registered with the bus during the test.
function countBusRuns() {
  const bus = GlobalEventBus.getInstance();
  const register = bus.register.bind(bus);
  const runs = vi.fn();
  const spy = vi.spyOn(bus, 'register').mockImplementation(
    (type, handler) =>
      register(type, (event) => {
        runs();
        handler(event);
      }),
  );
  onTestFinished(() => spy.mockRestore());

  return runs;
}

const anchor = () =>
  document.documentElement.style.getPropertyValue('overflow-anchor');

function hold(find: () => Element | undefined) {
  const stop = holdAtTop(find);
  onTestFinished(stop);
  return stop;
}

function holdMounted() {
  const element = mountElement('section');
  return { element, stop: hold(() => element) };
}

describe('util: holdAtTop', () => {
  it('should scroll the element to the top on the call', () => {
    const { scroll } = stubElementScroll();

    const { element } = holdMounted();

    // Once at the call, once at the first size the observer reports.
    expect(scroll).toHaveBeenCalledTimes(2);
    expect(scroll).toHaveBeenCalledWith({ block: 'start' });
    expect(new Set(scroll.mock.contexts)).toEqual(new Set([element]));
  });

  it('should scroll it again when the page resizes', () => {
    const { resize } = controlResize();
    const { scroll } = stubElementScroll();
    const { element } = holdMounted();
    const before = scroll.mock.calls.length;

    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before + 1);
    expect(scroll.mock.contexts.at(-1)).toBe(element);
  });

  it('should stop holding it after a scroll it did not make', () => {
    const { resize } = controlResize();
    const { scroll, scrollTo } = stubElementScroll();
    holdMounted();

    scrollTo(200);
    window.dispatchEvent(new Event('scroll'));
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before);
  });

  it.each([
    { name: 'a press', event: () => new PointerEvent('pointerdown') },
    { name: 'a key', event: () => new KeyboardEvent('keydown') },
  ])('should stop holding it after $name', ({ event }) => {
    const { resize } = controlResize();
    const { scroll } = stubElementScroll();
    holdMounted();

    window.dispatchEvent(event());
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(before).toBeGreaterThan(0);
    expect(scroll).toHaveBeenCalledTimes(before);
  });

  it('should keep holding it after a scroll it made', () => {
    const { resize } = controlResize();
    const { scroll } = stubElementScroll();
    holdMounted();

    window.dispatchEvent(new Event('scroll'));
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before + 1);
  });

  it.each([ELEMENT_TOP - 1, ELEMENT_TOP + 1])(
    'should keep holding it after the page moves a pixel, to %i',
    (scrollY) => {
      const { resize } = controlResize();
      const { scroll, scrollTo } = stubElementScroll();
      holdMounted();

      scrollTo(scrollY);
      window.dispatchEvent(new Event('scroll'));
      const before = scroll.mock.calls.length;
      resize(document.body);

      expect(scroll).toHaveBeenCalledTimes(before + 1);
    },
  );

  it('should leave no handler with the bus once it stops holding', () => {
    const { resize } = controlResize();
    const { scroll, scrollTo } = stubElementScroll();
    const runs = countBusRuns();
    holdMounted();

    scrollTo(200);
    window.dispatchEvent(new Event('scroll'));
    const before = scroll.mock.calls.length;
    scrollTo(100);
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new PointerEvent('pointerdown'));
    window.dispatchEvent(new KeyboardEvent('keydown'));
    resize(document.body);

    expect(runs).toHaveBeenCalledTimes(1);
    expect(scroll).toHaveBeenCalledTimes(before);
  });

  it.each<
    {
      name: string;
      letGo: (
        page: { stop: () => void; scrollTo: (y: number) => void },
      ) => void;
    }
  >([
    { name: 'the cleanup', letGo: ({ stop }) => stop() },
    {
      name: 'a scroll of the reader',
      letGo: ({ scrollTo }) => {
        scrollTo(200);
        window.dispatchEvent(new Event('scroll'));
      },
    },
    {
      name: 'a press',
      letGo: () => window.dispatchEvent(new PointerEvent('pointerdown')),
    },
    {
      name: 'a key',
      letGo: () => window.dispatchEvent(new KeyboardEvent('keydown')),
    },
  ])(
    'should keep the browser from anchoring the scroll while it holds, until $name',
    ({ letGo }) => {
      const { scrollTo } = stubElementScroll();
      const { stop } = holdMounted();

      expect(anchor()).toBe('none');

      letGo({ stop, scrollTo });

      expect(anchor()).toBe('');
    },
  );

  it('should leave a newer hold its anchoring when a released one is let go again', () => {
    stubElementScroll();
    const { stop } = holdMounted();
    window.dispatchEvent(new PointerEvent('pointerdown'));
    holdMounted();

    stop();

    expect(anchor()).toBe('none');
  });

  it('should stop holding it after the cleanup', () => {
    const { resize } = controlResize();
    const { scroll } = stubElementScroll();
    const { stop } = holdMounted();

    stop();
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before);
  });

  describe('an element still to land', () => {
    it('should scroll nothing until it lands, then scroll it to the top', () => {
      const { resize } = controlResize();
      const { scroll } = stubElementScroll();
      const landed: Element[] = [];
      hold(() => landed.at(0));
      resize(document.body);
      const before = scroll.mock.calls.length;

      const element = mountElement('section');
      landed.push(element);
      resize(document.body);

      expect(before).toBe(0);
      expect(scroll.mock.contexts).toEqual([element]);
    });

    it('should scroll nothing once it lands after a scroll of the reader', () => {
      const { resize } = controlResize();
      const { scroll, scrollTo } = stubElementScroll();
      const landed: Element[] = [];
      hold(() => landed.at(0));

      scrollTo(200);
      window.dispatchEvent(new Event('scroll'));
      landed.push(mountElement('section'));
      resize(document.body);

      expect(scroll).not.toHaveBeenCalled();
    });
  });
});

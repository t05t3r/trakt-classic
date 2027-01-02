import Modal from '#lib/components/dialogs/Modal.svelte';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { buttonSnippet } from '#test/beds/buttons/buttonSnippet.ts';
import { emulateFocusVisible } from '#test/beds/focus/emulateFocusVisible.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import PopoverHost from '#test/beds/menus/PopoverHost.svelte';
import { clickWith } from '#test/beds/pointer/clickWith.ts';
import HintsHost from '#test/beds/tooltip/HintsHost.svelte';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { type ComponentProps, createRawSnippet } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const DELAY = 150;
const BLOCKED = { content: 'Watch it first', keepOpenOnPress: true };
const OPENS_WITHIN = { content: 'The box', opensOnFocusWithin: true };

const poster = () => screen.getByRole('link', { name: 'Poster' });
const box = () => screen.getByRole('group', { name: 'Box' });
const inside = () => screen.getByRole('link', { name: 'Inside' });
const beside = () => screen.getByRole('link', { name: 'Beside' });
const badge = () => screen.getByRole('img', { name: 'Badge' });
const rank = () => screen.getByRole('button', { name: 'Rank' });
const menu = () => screen.queryByRole('menu', { name: 'Sort by' });
const tooltip = () => assertDefined(document.querySelector('.trakt-tooltip'), 'No tooltip open');

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

function setup(props: ComponentProps<typeof HintsHost> = {}) {
  const user = userEvent.setup({
    advanceTimers: (ms) => vi.advanceTimersByTime(ms),
  });
  const { rerender } = render(HintsHost, { props });

  const hover = async (element: Element) => {
    await user.hover(element);
    await pass(DELAY);
  };

  // jsdom lays nothing out, so every box is the one point a plain move ends on.
  const leave = async () => {
    await user.pointer({ target: document.body, coords: { x: 900, y: 900 } });
    // bits-ui waits a little for a pointer on its way to the tooltip.
    await pass(DELAY * 2);
  };

  // The pointer's events up to a finger's lift, with a click unless it scrolled.
  const touch = async (element: Element) => {
    await fireEvent.pointerOver(element, { pointerType: 'touch' });
    // Off the one point every box is, or bits-ui reads the press as on the tooltip.
    await fireEvent.pointerDown(element, {
      pointerType: 'touch',
      clientX: 900,
      clientY: 900,
    });
  };

  // As iOS Safari taps by default, whose click says a mouse made it.
  const tap = async (element: Element, click = () => clickWith(element, 'mouse')) => {
    await touch(element);
    await fireEvent.pointerUp(element, { pointerType: 'touch' });
    await fireEvent.pointerOut(element, { pointerType: 'touch' });
    await click();
    await pass(0);
  };

  return { user, rerender, hover, leave, touch, tap };
}

describe('component: HintHost', () => {
  beforeEach(() => {
    stubClientRects();
    vi.useFakeTimers();
  });

  afterEach(() => {
    // jsdom never runs a frame again if the one it waits for is dropped with the fake timers.
    vi.runAllTimers();
    vi.useRealTimers();
  });

  describe('look', () => {
    it('should show the hint and its detail lines', async () => {
      const { hover } = setup({
        poster: { content: 'The poster', detail: 'Season 1\nWatched' },
      });

      await hover(poster());

      expect(
        [...tooltip().querySelectorAll('p')].map((line) => [
          line.textContent,
          line.classList.contains('trakt-tooltip-detail'),
        ]),
      ).toEqual([
        ['The poster', false],
        ['Season 1\nWatched', true],
      ]);
    });

    it('should point an arrow from its top side at the element', async () => {
      const { hover } = setup();

      await hover(poster());

      expect(tooltip().querySelector('.tooltip-arrow')).toHaveAttribute('data-side', 'top');
    });

    it('should open below the element when asked to', async () => {
      const { hover } = setup({
        poster: { content: 'The poster', side: 'bottom' },
      });

      await hover(poster());

      expect(tooltip().querySelector('.tooltip-arrow')).toHaveAttribute('data-side', 'bottom');
    });

    it('should render a snippet', async () => {
      const content = createRawSnippet(() => ({
        render: () => '<p>The <b>bold</b> poster</p>',
      }));
      const { hover } = setup({ poster: { content } });

      await hover(poster());

      expect(tooltip().querySelector('b')).toHaveTextContent('bold');
      expect(poster()).toHaveAccessibleDescription('The bold poster');
    });

    it('should follow a hint that changes while it is open', async () => {
      const { hover, rerender } = setup();
      await hover(poster());

      await rerender({ poster: { content: 'Another poster' } });
      await pass(0);

      expect(poster()).toHaveAccessibleDescription('Another poster');
    });
  });

  describe('hover', () => {
    it('should open once the pointer has rested on the element, naming it as described only then', async () => {
      const { user } = setup();

      expect(poster()).not.toHaveAttribute('aria-describedby');

      await user.hover(poster());
      await pass(DELAY - 1);
      expect(poster()).not.toHaveAttribute('aria-describedby');

      await pass(1);
      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should count the delay from the entry, not from the last child crossed', async () => {
      setup();

      await fireEvent.pointerOver(poster());
      await pass(DELAY - 1);
      const image = screen.getByText('Image');
      await fireEvent.pointerOut(poster(), { relatedTarget: image });
      await fireEvent.pointerOver(image);
      await pass(1);

      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should stay shut when the pointer leaves within the delay', async () => {
      const { user } = setup();

      await user.hover(poster());
      await pass(DELAY - 1);
      await user.hover(document.body);
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut when the pointer leaves the window within the delay', async () => {
      setup();

      await fireEvent.pointerOver(poster());
      await fireEvent.pointerOut(poster(), { relatedTarget: null });
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close once the pointer has left, leaving no description', async () => {
      const { hover, leave } = setup();
      await hover(poster());

      await leave();

      expect(poster()).not.toHaveAttribute('aria-describedby');
      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it("should move to the next element after that element's delay", async () => {
      const { hover } = setup();
      await hover(poster());

      await hover(box());

      expect(box()).toHaveAccessibleDescription('The box');
      expect(poster()).not.toHaveAttribute('aria-describedby');
      expect(document.querySelectorAll('.trakt-tooltip')).toHaveLength(1);
    });

    it('should open over a link inside the element', async () => {
      const { hover } = setup();

      await hover(inside());

      expect(box()).toHaveAccessibleDescription('The box');
    });

    it('should stay open while the pointer is on the tooltip, crossing another element on its way', async () => {
      const { user, hover } = setup();
      await hover(poster());

      await fireEvent.pointerLeave(poster(), { relatedTarget: box() });
      await fireEvent.pointerOver(box());
      await user.hover(tooltip());
      await pass(DELAY * 2);

      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should close once the pointer has left the tooltip too', async () => {
      const { user, hover, leave } = setup();
      await hover(poster());
      await user.hover(tooltip());

      await leave();

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close at once when the pointer leaves an element whose tooltip lets it through', async () => {
      const { user, hover } = setup({
        poster: { content: 'The poster', isPassThrough: true },
      });
      await hover(poster());

      await user.hover(box());
      await pass(0);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut while its element has no hint', async () => {
      const { hover } = setup({ poster: null });

      await hover(poster());

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close when its element loses its hint', async () => {
      const { hover, rerender } = setup();
      await hover(poster());

      await rerender({ poster: null });
      await pass(0);

      expect(poster()).not.toHaveAttribute('aria-describedby');
      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it('should stay shut when the hint returns after the pointer has left', async () => {
      const { hover, leave, rerender } = setup();
      await hover(poster());
      await rerender({ poster: null });
      await pass(0);

      await leave();
      await rerender({ poster: { content: 'The poster' } });
      await pass(DELAY * 2);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it("should leave the element's own description in its place", async () => {
      const { hover, rerender } = setup();
      await hover(poster());

      await rerender({ poster: null, described: 'own' });
      await pass(0);

      expect(poster()).toHaveAttribute('aria-describedby', 'own');
    });

    it('should not describe an element by a tooltip that repeats its text', async () => {
      const { hover } = setup({ poster: { content: 'Poster', isOwnText: true } });

      await hover(poster());

      expect(tooltip()).toHaveTextContent(/^Poster$/);
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should describe the element once an open tooltip says more than its text', async () => {
      const { hover, rerender } = setup({ poster: { content: 'Poster', isOwnText: true } });
      await hover(poster());

      await rerender({ poster: { content: 'The full poster' } });
      await pass(0);

      expect(poster()).toHaveAccessibleDescription('The full poster');
    });

    it('should stay shut on a touch', async () => {
      setup();

      await fireEvent.pointerOver(poster(), { pointerType: 'touch' });
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });
  });

  describe('tap', () => {
    it.each([
      { name: 'a mouse', click: () => clickWith(poster(), 'mouse') },
      { name: 'a touch', click: () => clickWith(poster(), 'touch') },
      { name: 'no pointer', click: () => fireEvent.click(poster()) },
    ])('should open at once on a blocked element, its click naming $name', async ({ click }) => {
      const { tap } = setup({ poster: BLOCKED });

      await tap(poster(), click);

      expect(poster()).toHaveAccessibleDescription('Watch it first');
    });

    it('should stay open through a second tap on the element', async () => {
      const { tap } = setup({ poster: BLOCKED });
      await tap(poster());

      await tap(poster());
      await pass(DELAY);

      expect(poster()).toHaveAccessibleDescription('Watch it first');
    });

    it.each<{ name: string; close: (page: ReturnType<typeof setup>) => unknown }>([
      { name: 'a tap elsewhere', close: ({ tap }) => tap(document.body) },
      { name: 'a tap on another control', close: ({ tap }) => tap(inside()) },
      { name: 'a scroll of the page', close: () => fireEvent.scroll(document) },
      { name: 'Escape', close: ({ user }) => user.keyboard('{Escape}') },
    ])('should close on $name', async ({ close }) => {
      const page = setup({ poster: BLOCKED });
      await page.tap(poster());

      await close(page);
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it('should take a tap on the reason, which closes it, over what is under it', async () => {
      const { user, tap } = setup({
        poster: { ...BLOCKED, isPassThrough: true },
      });
      await tap(poster());
      const reason = tooltip();

      expect(reason).toHaveStyle({ pointerEvents: 'auto', cursor: 'pointer' });

      await user.pointer([{ target: reason, keys: '[TouchA>]' }]);
      expect(poster()).toHaveAccessibleDescription('Watch it first');

      await clickWith(reason, 'mouse');
      await pass(0);

      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it('should let a mouse through the reason a hover opened', async () => {
      const { hover, tap } = setup({
        poster: { ...BLOCKED, isPassThrough: true },
      });
      await tap(poster());
      await fireEvent.scroll(document);
      await pass(0);

      await hover(poster());

      expect(tooltip()).toHaveStyle({ pointerEvents: 'none' });
      expect(tooltip()).not.toHaveStyle({ cursor: 'pointer' });
    });

    it('should move to another blocked element', async () => {
      const { tap } = setup({
        poster: BLOCKED,
        box: { content: 'Not released yet', keepOpenOnPress: true },
      });
      await tap(poster());

      await tap(box());
      await pass(DELAY);

      expect(box()).toHaveAccessibleDescription('Not released yet');
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut on an element that is not blocked', async () => {
      const { tap } = setup();

      await tap(poster());
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut on an element its own tap blocks', async () => {
      const { tap, rerender } = setup({
        onclick: () => void rerender({ poster: BLOCKED }),
      });

      await tap(poster());
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut on a scroll that starts on the element', async () => {
      const { touch } = setup({ poster: BLOCKED });

      await touch(poster());
      await fireEvent.pointerCancel(poster(), { pointerType: 'touch' });
      await fireEvent.scroll(document);
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it.each<{ name: string; press: (page: ReturnType<typeof setup>) => unknown }>([
      { name: 'a tap', press: ({ tap }) => tap(poster()) },
      {
        name: 'a drag',
        press: async ({ touch }) => {
          await touch(poster());
          await fireEvent.pointerCancel(poster(), { pointerType: 'touch' });
        },
      },
    ])('should stay shut on a click with no press of its own after $name', async ({ press }) => {
      const page = setup({ poster: BLOCKED });
      await press(page);
      await fireEvent.scroll(document);
      await pass(DELAY);

      await fireEvent.click(poster());
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay shut on a click from the keyboard after a touch that ended in no click', async () => {
      const { user, touch } = setup({ poster: BLOCKED });
      await touch(poster());
      await fireEvent.pointerUp(poster(), { pointerType: 'touch' });
      await user.tab();
      await pass(DELAY);
      await user.keyboard('{Escape}');

      await user.keyboard('{Enter}');
      await pass(DELAY);

      expect(poster()).toHaveFocus();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should leave a click with a mouse to the hover', async () => {
      setup({ poster: BLOCKED });

      await fireEvent.pointerOver(poster());
      await fireEvent.pointerDown(poster(), { pointerType: 'mouse' });
      await clickWith(poster(), 'mouse');
      await pass(DELAY - 1);
      expect(poster()).not.toHaveAttribute('aria-describedby');

      await pass(1);
      expect(poster()).toHaveAccessibleDescription('Watch it first');
    });

    it('should stay shut on a click from the keyboard after a tap and Escape', async () => {
      const { user, tap } = setup({ poster: BLOCKED });
      await tap(poster());
      await user.tab();
      await pass(DELAY);
      await user.keyboard('{Escape}');

      await user.keyboard('{Enter}');
      await pass(DELAY);

      expect(poster()).toHaveFocus();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });
  });

  describe('keyboard', () => {
    it('should open at once on the focus of the element itself', async () => {
      const { user } = setup();

      await user.tab();
      await pass(0);

      expect(poster()).toHaveFocus();
      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should close on the blur, and stay shut on the focus of a link inside an element', async () => {
      const { user } = setup();
      await user.tab();

      await user.tab();
      await pass(DELAY);

      expect(inside()).toHaveFocus();
      expect(poster()).not.toHaveAttribute('aria-describedby');
      expect(box()).not.toHaveAttribute('aria-describedby');
    });

    it('should open on the focus of a link inside an element that asks for it, and close as the focus leaves the link', async () => {
      const { user } = setup({ box: OPENS_WITHIN });
      await user.tab();
      await user.tab();
      await pass(0);

      expect(inside()).toHaveFocus();
      expect(inside()).toHaveAccessibleDescription('The box');
      expect(box()).not.toHaveAttribute('aria-describedby');

      // To no other hinted element, whose tooltip would take this one's place.
      inside().blur();
      await pass(0);

      expect(inside()).not.toHaveAttribute('aria-describedby');
    });

    it('should close, and stay shut, as the focus moves to another link inside such an element', async () => {
      const { user } = setup({ box: OPENS_WITHIN });
      await user.tab();
      await user.tab();
      await pass(0);
      expect(inside()).toHaveAccessibleDescription('The box');

      await user.tab();
      await pass(DELAY);

      expect(beside()).toHaveFocus();
      expect(document.querySelector('.trakt-tooltip')).toBeNull();
      expect(inside()).not.toHaveAttribute('aria-describedby');
      expect(beside()).not.toHaveAttribute('aria-describedby');
    });

    it('should describe the link inside such an element when the focus reaches it under a tooltip a hover opened', async () => {
      const { user, hover } = setup({ box: OPENS_WITHIN, isShown: false });
      await hover(box());
      expect(tooltip()).toBeInTheDocument();

      await user.tab();
      await pass(0);

      expect(inside()).toHaveFocus();
      expect(tooltip()).toBeInTheDocument();
      expect(inside()).toHaveAccessibleDescription('The box');
    });

    it("should stay shut on a focus inside such an element that is not the keyboard's", async () => {
      emulateFocusVisible();
      setup({ box: OPENS_WITHIN });

      inside().focus();
      await pass(DELAY);

      expect(inside()).toHaveFocus();
      expect(inside()).not.toHaveAttribute('aria-describedby');
    });

    it("should stay shut on a focus that is not the keyboard's", async () => {
      emulateFocusVisible();
      setup();

      poster().focus();
      await pass(DELAY);

      expect(poster()).toHaveFocus();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close on Escape when a hover put it in place of the one a focus opened', async () => {
      const { user, hover } = setup({ box: OPENS_WITHIN });
      await user.tab();
      await pass(0);
      expect(poster()).toHaveAccessibleDescription('The poster');
      await hover(box());
      expect(tooltip()).toHaveTextContent('The box');

      await user.keyboard('{Escape}');
      await pass(DELAY);

      expect(document.querySelector('.trakt-tooltip')).toBeNull();
      expect(poster()).toHaveFocus();
    });

    it('should close on Escape and open again on a later hover', async () => {
      const { user, hover, leave } = setup();
      await hover(poster());

      await user.keyboard('{Escape}');
      await pass(DELAY);
      expect(poster()).not.toHaveAttribute('aria-describedby');

      await leave();
      await hover(poster());
      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should stay open through the scroll the focus makes, and close on a later one', async () => {
      const { user } = setup();
      await user.tab();

      await fireEvent.scroll(document);
      await pass(0);
      expect(poster()).toHaveAccessibleDescription('The poster');

      await pass(DELAY);
      await fireEvent.scroll(document);
      await pass(0);
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });
  });

  describe('close', () => {
    const openPopover = async () => {
      render(PopoverHost);
      fireEvent.click(screen.getByRole('button', { name: 'Rate' }));
      await pass(DELAY);
    };

    const openModalUnderHint = async (onClose = vi.fn()) => {
      render(Modal, {
        title: 'Title',
        onClose,
        children: buttonSnippet('Body'),
      });
      await pass(DELAY);
      // The dialog's scroll lock turns off pointer events on the body.
      await fireEvent.pointerOver(poster());
      await pass(DELAY);
    };

    it.each(['mouse', 'touch'])('should close on a %s press', async (type) => {
      const { hover } = setup();
      await hover(poster());

      await fireEvent.pointerDown(screen.getByText('Image'), {
        pointerType: type,
      });
      await pass(0);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should cancel a pending open on a press', async () => {
      const { user } = setup();
      await user.hover(poster());

      await fireEvent.pointerDown(poster());
      await pass(DELAY);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay open on a press when asked to', async () => {
      const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
      const { user, hover } = setup({
        poster: { content: 'The poster', keepOpenOnPress: true },
        onclick,
      });
      await hover(poster());

      await user.click(poster());
      await pass(DELAY);

      expect(onclick).toHaveBeenCalledOnce();
      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should leave a press on its element to close the popover it is over', async () => {
      emulateFocusVisible();
      const { hover } = setup();
      await openPopover();
      const dialog = () => screen.queryByRole('dialog');
      expect(dialog()).toBeInTheDocument();
      await hover(poster());

      fireEvent.pointerDown(poster(), { clientX: 1, clientY: 1 });
      await pass(DELAY);

      expect(dialog()).not.toBeInTheDocument();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close with the popover it is over on one Escape', async () => {
      const { user, hover } = setup();
      await openPopover();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await hover(poster());
      expect(poster()).toHaveAccessibleDescription('The poster');

      await user.keyboard('{Escape}');
      await pass(DELAY);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Rate' })).toHaveFocus();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should leave Escape to ask the dialog it is over to close', async () => {
      const onClose = vi.fn();
      const { user } = setup();
      await openModalUnderHint(onClose);
      expect(poster()).toHaveAccessibleDescription('The poster');

      await user.keyboard('{Escape}');
      await pass(DELAY);

      expect(onClose).toHaveBeenCalledOnce();
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should leave Tab to the popover it is over, which keeps the focus inside', async () => {
      const { user, hover } = setup();
      await openPopover();
      screen.getByRole('button', { name: 'Strong' }).focus();
      await hover(poster());
      expect(poster()).toHaveAccessibleDescription('The poster');

      await user.tab();

      expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus();
    });

    it('should leave Tab to the dialog it is over, which keeps the focus inside', async () => {
      const { user } = setup();
      await openModalUnderHint();
      screen.getByRole('button', { name: 'Body' }).focus();
      expect(poster()).toHaveAccessibleDescription('The poster');

      await user.tab();

      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    });

    it('should close on a click from the keyboard', async () => {
      const { user } = setup();
      await user.tab();

      await user.keyboard('{Enter}');
      await pass(0);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should stay open on a press on the tooltip', async () => {
      const { user, hover } = setup();
      await hover(poster());

      await user.pointer({ target: tooltip(), keys: '[MouseLeft]' });
      await pass(DELAY);

      expect(poster()).toHaveAccessibleDescription('The poster');
    });

    it('should close on a scroll of the page', async () => {
      const { hover } = setup();
      await hover(poster());

      await fireEvent.scroll(document);
      await pass(0);

      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close when its element leaves the page', async () => {
      const { hover, rerender } = setup();
      await hover(poster());

      await rerender({ isShown: false });
      await pass(0);

      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it('should stay shut when its element leaves the page within the delay', async () => {
      const { user, rerender } = setup();
      await user.hover(poster());

      await rerender({ isShown: false });
      await pass(DELAY);

      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });
  });

  describe('around an element with a hint', () => {
    it("should leave the inner element's hover to its own hint", async () => {
      const { hover } = setup();

      await hover(badge());

      expect(badge()).toHaveAccessibleDescription('The badge');
      expect(poster()).not.toHaveAttribute('aria-describedby');
    });

    it('should close on the way to the inner element and come back with the pointer', async () => {
      const { user, hover } = setup();
      await hover(poster());

      await user.hover(badge());
      await pass(0);
      expect(poster()).not.toHaveAttribute('aria-describedby');
      await pass(DELAY);
      expect(badge()).toHaveAccessibleDescription('The badge');

      await hover(poster());
      expect(poster()).toHaveAccessibleDescription('The poster');
    });
  });

  describe('on a menu trigger', () => {
    it('should show the hint on a hover, with the menu shut', async () => {
      const { hover } = setup();

      await hover(rank());

      expect(rank()).toHaveAccessibleDescription('Change the order');
      expect(menu()).not.toBeInTheDocument();
    });

    it('should leave the click to the menu and close', async () => {
      const { user, hover } = setup();
      await hover(rank());

      await user.click(rank());
      await pass(0);

      expect(menu()).toBeVisible();
      expect(rank()).not.toHaveAttribute('aria-describedby');
    });

    it('should leave the keyboard to the menu', async () => {
      const { user } = setup();
      await user.tab();
      await user.tab();
      await user.tab();
      await user.tab();
      expect(rank()).toHaveAccessibleDescription('Change the order');

      await user.keyboard('{Enter}');
      await pass(0);

      expect(menu()).toBeVisible();
    });
  });
});

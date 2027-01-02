import { expectClosedOn } from '$test/beds/menus/expectClosedOn.ts';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { setDocumentDirection } from '$test/beds/direction/setDocumentDirection.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { COMPOSING } from '$test/beds/keyboard/COMPOSING.ts';
import AnchoredPopoverHost from '$test/beds/menus/AnchoredPopoverHost.svelte';
import { closeFromOutside } from '$test/beds/menus/closeFromOutside.ts';
import { expectPanelLeft } from '$test/beds/menus/expectPanelLeft.ts';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { placeElement } from '$test/beds/menus/placeElement.ts';
import { placeMenuTrigger } from '$test/beds/menus/placeMenuTrigger.ts';
import PopoverHost from '$test/beds/menus/PopoverHost.svelte';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { nextFrame } from '$test/beds/promise/nextFrame.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { openFlyoutIn } from './openFlyouts.ts';

const trigger = () => screen.getByRole('button', { name: 'Rate' });
const dialog = () => screen.queryByRole('dialog', { name: 'Your rating' });
const anchor = (name = 'First anchor') => screen.getByRole('button', { name });
const openPopover = async (opener = 'Rate') => {
  const opened = await openDialogByClick(opener, 'Your rating');
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
  );
  return opened;
};

// The trap sends any focus outside its content back, unless a layer the press opened has paused it.
const focusPastTrap = (element: HTMLElement) => {
  window.addEventListener(
    'focusin',
    (event) => event.stopImmediatePropagation(),
    { capture: true, once: true },
  );
  element.focus();
};

// The press leaves the popover open, and the click that ends it closes it.
const expectTriggerToClose = async () => {
  const pressLeavesItOpen = async () => {
    fireEvent.pointerDown(trigger(), { clientX: 1, clientY: 1 });
    await waitNegativeClaim();
    expect(dialog()).toBeInTheDocument();
  };

  // bits-ui drops a press made before its outside-press listener is on, so only the second is sure to land.
  await pressLeavesItOpen();
  await pressLeavesItOpen();
  fireEvent.click(trigger());

  await expectClosedOn(dialog, trigger);
};

beforeEach(() => {
  stubClientRects();
});

describe('component: Popover', () => {
  it('should open from the trigger as a dialog named by its label', async () => {
    render(PopoverHost);

    expect(dialog()).not.toBeInTheDocument();

    expect(await openDialogByClick('Rate', 'Your rating')).toBeVisible();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('should name its dialog in the open trigger', async () => {
    render(PopoverHost);

    const opened = await openPopover();

    expect(controlledBy(trigger())).toBe(opened);
  });

  it.each([['Enter', '{Enter}'], ['Space', ' ']])(
    'should open with %s and focus its first control',
    async (_name, key) => {
      render(PopoverHost);
      trigger().focus();

      await userEvent.keyboard(key);

      expect(await screen.findByRole('dialog', { name: 'Your rating' }))
        .toBeVisible();
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
      );
    },
  );

  it('should hold its content alone, with no arrow', async () => {
    render(PopoverHost);

    const opened = await openPopover();

    expect([...opened.children].map((child) => child.textContent))
      .toEqual(['Weak', 'Strong']);
  });

  it('should render outside the container of its trigger', async () => {
    const { container } = render(PopoverHost);

    const opened = await openPopover();

    expect(container.contains(trigger())).toBe(true);
    expect(container.contains(opened)).toBe(false);
  });

  it('should focus the control around what a press landed on', async () => {
    const other = mountElement('button');
    const icon = mountElement('span', other);
    render(PopoverHost);
    await openPopover();

    await closeFromOutside(dialog, icon);

    expect(other).toHaveFocus();
  });

  describe('a press outside the content', () => {
    const isFocusHeld = async (
      pressed: Element,
      keys: '[MouseLeft]' | '[TouchA]',
    ) => {
      const { promise, resolve } = Promise.withResolvers<boolean>();
      pressed.addEventListener(
        'mousedown',
        (event) => resolve(event.defaultPrevented),
        { once: true },
      );
      await userEvent.pointer({ keys, target: pressed });
      return promise;
    };

    it('should hold the focus through a mouse press on another control', async () => {
      const other = mountElement('button');
      render(PopoverHost);
      await openPopover();

      expect(await isFocusHeld(other, '[MouseLeft]')).toBe(true);
    });

    it('should hold the focus through a mouse press on what a press alone can focus', async () => {
      const pane = mountElement('div');
      pane.tabIndex = -1;
      const text = mountElement('p', pane);
      render(PopoverHost);
      await openPopover();

      expect(await isFocusHeld(text, '[MouseLeft]')).toBe(true);
    });

    it('should leave a tap on another control to the browser', async () => {
      const other = mountElement('button');
      render(PopoverHost);
      await openPopover();

      expect(await isFocusHeld(other, '[TouchA]')).toBe(false);
    });

    it('should leave a mouse press on text to the browser', async () => {
      const text = mountElement('p');
      render(PopoverHost);
      await openPopover();

      expect(await isFocusHeld(text, '[MouseLeft]')).toBe(false);
    });

    it('should leave a mouse press inside the content to the browser', async () => {
      render(PopoverHost);
      await openPopover();

      const inside = screen.getByRole('button', { name: 'Strong' });
      expect(await isFocusHeld(inside, '[MouseLeft]')).toBe(false);
    });
  });

  it('should focus another control when a press on it found no focus at all', async () => {
    const other = mountElement('button');
    render(PopoverHost);
    await openPopover();

    screen.getByRole('button', { name: 'Weak' }).blur();
    await closeFromOutside(dialog, other);

    expect(other).toHaveFocus();
  });

  it('should focus the trigger on Escape when the focus has left the content', async () => {
    const taker = mountElement('button');
    render(PopoverHost);
    await openPopover();

    // bits-ui's focus scope remounts just after the open and focuses the content again on the next frame.
    await nextFrame();
    focusPastTrap(taker);
    await userEvent.keyboard('{Escape}');

    await expectClosedOn(dialog, trigger);
  });

  it.each(COMPOSING)(
    'should stay open on the Escape that ends a composition inside it, marked by $mark',
    async ({ init }) => {
      render(PopoverHost);
      const opened = await openPopover();
      const inside = screen.getByRole('button', { name: 'Weak' });

      fireEvent.keyDown(inside, { key: 'Escape', ...init });
      await waitNegativeClaim();
      expect(opened).toBeInTheDocument();

      fireEvent.keyDown(inside, { key: 'Escape' });
      await expectClosedOn(dialog, trigger);
    },
  );

  it('should close on a press on plain content and focus the trigger', async () => {
    const content = mountElement('p');
    render(PopoverHost);
    await openPopover();

    await closeFromOutside(dialog, content);

    expect(trigger()).toHaveFocus();
  });

  it('should close on a press on its trigger and focus it', async () => {
    render(PopoverHost);
    await openPopover();

    await expectTriggerToClose();
  });

  it('should focus the trigger on Escape when the focus was elsewhere at the open', async () => {
    const other = mountElement('button');
    render(PopoverHost);
    other.focus();

    fireEvent.click(trigger());
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
    );
    await userEvent.keyboard('{Escape}');

    await expectClosedOn(dialog, trigger);
  });

  it.each(
    [
      [undefined, 'bottom'],
      ['top', 'top'],
      ['bottom', 'bottom'],
    ] as const,
  )('should open on side %s as %s', async (side, placed) => {
    render(PopoverHost, { props: { side } });

    expect(await openPopover()).toHaveAttribute('data-side', placed);
  });

  it.each(
    [
      { align: undefined, placed: 'center', panelLeft: 85 },
      { align: 'start', placed: 'start', panelLeft: 150 },
      { align: 'end', placed: 'end', panelLeft: 20 },
    ] as const,
  )(
    'should align with its trigger as $placed given $align',
    async ({ align, placed, panelLeft }) => {
      render(PopoverHost, { props: { align } });
      placeMenuTrigger(trigger(), { left: 150, width: 80 });

      const opened = await openPopover();

      await expectPanelLeft(opened, panelLeft);
      expect(opened).toHaveAttribute('data-align', placed);
    },
  );

  it.each([
    {
      where: '10px from a near left side',
      place: { left: 5, width: 45 },
      panelLeft: 10,
    },
    {
      where: '10px from a near right side',
      place: { left: 325, width: 45 },
      panelLeft: 155,
    },
    {
      where: 'centred where it has room',
      place: { left: 150, width: 80 },
      panelLeft: 85,
    },
  ])('should stand $where', async ({ place, panelLeft }) => {
    render(PopoverHost);
    placeMenuTrigger(trigger(), place);

    await expectPanelLeft(await openPopover(), panelLeft);
  });

  it.each([
    { isEndInset: true, inset: true },
    { isEndInset: false, inset: false },
    { isEndInset: undefined, inset: false },
  ])(
    'should mark the end inset on its panel at isEndInset $isEndInset',
    async ({ isEndInset, inset }) => {
      render(PopoverHost, { props: { align: 'end', isEndInset } });
      placeMenuTrigger(trigger());

      const opened = await openPopover();

      expect(opened).toHaveAttribute('data-align', 'end');
      expect(opened.hasAttribute('data-end-inset')).toBe(inset);
    },
  );

  // jsdom applies no margin, so the panel's own 5px at an inset end is missing here.
  it.each([
    {
      where: '5px from the right side at an inset end',
      dir: 'ltr',
      place: { left: 330, width: 45 },
      panelLeft: 160,
    },
    {
      where: '5px from the left side at an inset end in rtl',
      dir: 'rtl',
      place: { left: 0, width: 45 },
      panelLeft: 5,
    },
  ])('should stand $where', async ({ dir, place, panelLeft }) => {
    setDocumentDirection(dir);
    render(PopoverHost, { props: { align: 'end', isEndInset: true } });
    placeMenuTrigger(trigger(), place);

    await expectPanelLeft(await openPopover(), panelLeft);
  });

  it.each(
    [
      [undefined, 'default'],
      ['default', 'default'],
      ['flush', 'flush'],
    ] as const,
  )('should take variant %s as %s', async (variant, shown) => {
    render(PopoverHost, { props: { variant } });

    expect(await openPopover()).toHaveAttribute('data-variant', shown);
  });

  it.each([
    { width: 'var(--ni-300)', given: 'var(--ni-300)' },
    { width: undefined, given: '' },
  ])('should take $width as its own width', async ({ width, given }) => {
    render(PopoverHost, { props: { width } });

    const opened = await openPopover();

    expect(opened.style.getPropertyValue('--popover-width')).toBe(given);
  });

  describe('with a trigger inside its anchor', () => {
    const anchorBox = () => screen.getByRole('group', { name: 'Scores' });
    const openAnchored = () => {
      render(PopoverHost, { props: { isAnchored: true, align: 'start' } });
      return openPopover();
    };

    it('should stand on the anchor, not on the trigger', async () => {
      render(PopoverHost, { props: { isAnchored: true, align: 'start' } });
      placeMenuTrigger(anchorBox(), { left: 20, width: 200 });
      placeElement(trigger(), { left: 150, width: 45 });

      await expectPanelLeft(await openPopover(), 20);
    });

    it('should close on Escape and focus the trigger', async () => {
      await openAnchored();

      await userEvent.keyboard('{Escape}');

      await expectClosedOn(dialog, trigger);
    });

    it('should close on a press on another control of the anchor and focus that control', async () => {
      await openAnchored();
      const score = screen.getByRole('button', { name: 'Score' });

      await closeFromOutside(dialog, score);

      expect(score).toHaveFocus();
    });

    it('should leave a press on its trigger to the click that closes it', async () => {
      await openAnchored();

      await expectTriggerToClose();
    });

    it('should hold as an open flyout of its trigger', async () => {
      await openAnchored();

      expect(openFlyoutIn(anchorBox())?.control).toBe(trigger());
    });
  });

  describe.each([
    {
      kind: 'on its trigger',
      control: 'trigger',
      renderHost: () => render(PopoverHost),
      opener: 'Rate',
      returnTo: trigger,
    },
    {
      kind: 'on an anchor',
      control: 'anchor',
      renderHost: () => render(AnchoredPopoverHost),
      opener: 'Open',
      returnTo: () => anchor(),
    },
  ])('$kind', ({ control, renderHost, opener, returnTo }) => {
    const open = () => openPopover(opener);

    it(`should close on Escape and focus the ${control}`, async () => {
      renderHost();
      await open();

      await userEvent.keyboard('{Escape}');

      await expectClosedOn(dialog, returnTo);
    });

    it(`should close on a press outside and focus the ${control}`, async () => {
      renderHost();
      await open();

      await closeFromOutside(dialog);

      expect(returnTo()).toHaveFocus();
    });

    it('should close on a press on another control and focus that control', async () => {
      const other = mountElement('button');
      renderHost();
      await open();

      await closeFromOutside(dialog, other);

      expect(other).toHaveFocus();
    });

    it('should leave the focus on what a press on another control moved it to', async () => {
      const other = mountElement('button');
      const taker = mountElement('button');
      other.addEventListener('pointerdown', () => focusPastTrap(taker), {
        once: true,
      });
      renderHost();
      await open();

      // bits-ui's focus scope remounts just after the open and focuses the content again on the next frame.
      await nextFrame();
      await closeFromOutside(dialog, other);

      expect(taker).toHaveFocus();
    });

    it(`should focus the ${control} on Escape after a press on another control closed it`, async () => {
      const other = mountElement('button');
      renderHost();
      await open();
      await closeFromOutside(dialog, other);

      await open();
      await userEvent.keyboard('{Escape}');

      await expectClosedOn(dialog, returnTo);
    });

    it(`should close when its content sets open to false and focus the ${control}`, async () => {
      renderHost();
      await open();

      await userEvent.click(screen.getByRole('button', { name: 'Strong' }));

      await expectClosedOn(dialog, returnTo);
    });

    it(`should hold as an open flyout of its ${control} only while open`, async () => {
      const { container } = renderHost();

      expect(openFlyoutIn(container)).toBeUndefined();

      const opened = await open();

      expect(openFlyoutIn(container)?.control).toBe(returnTo());
      expect(openFlyoutIn(container)?.contains(opened)).toBe(true);

      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(openFlyoutIn(container)).toBeUndefined());
    });

    it(`should close from the hold it gives the open flyouts and focus the ${control}`, async () => {
      const { container } = renderHost();
      await open();

      openFlyoutIn(container)?.close();

      await expectClosedOn(dialog, returnTo);
    });
  });

  describe('anchored', () => {
    it('should open from its parent with no trigger of its own', async () => {
      render(AnchoredPopoverHost);

      expect(dialog()).not.toBeInTheDocument();
      expect(await openPopover('Open')).toBeVisible();
      expect(anchor()).not.toHaveAttribute('aria-haspopup');
      expect(anchor()).not.toHaveAttribute('aria-expanded');
    });

    it('should close on a press on the anchor and focus it', async () => {
      render(AnchoredPopoverHost);
      await openPopover('Open');

      // bits-ui re-attaches its outside-press listener just after the open and drops a press made before it.
      await waitFor(() => {
        fireEvent.pointerDown(anchor(), { clientX: 1, clientY: 1 });
        expect(dialog()).not.toBeInTheDocument();
      });

      expect(anchor()).toHaveFocus();
    });

    it('should focus the anchor as it stands at the close', async () => {
      const { rerender } = render(AnchoredPopoverHost);
      await openPopover('Open');

      await rerender({ isSwapped: true });
      await userEvent.keyboard('{Escape}');

      await expectClosedOn(dialog, () => anchor('Second anchor'));
    });
  });
});

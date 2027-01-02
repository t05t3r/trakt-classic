import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { closeFromOutside } from '$test/beds/menus/closeFromOutside.ts';
import { expectClosedOn } from '$test/beds/menus/expectClosedOn.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { placeMenuTrigger } from '$test/beds/menus/placeMenuTrigger.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TextFilterPopover from './TextFilterPopover.svelte';

const LABEL = 'Filter by name or role';
const HELP = 'Only display people with a name or role matching your term.';

const trigger = () => screen.getByRole('button', { name: /^Filter by/ });
const dialog = () => screen.queryByRole('dialog', { name: LABEL });
const field = () => screen.getByRole('textbox', { name: 'Search terms' });
const button = (name: string) => screen.getByRole('button', { name });

function renderFilter(value = '') {
  const onApply = vi.fn();
  const props = { label: LABEL, help: HELP, value, onApply };
  renderComponent(TextFilterPopover, { props });
  placeMenuTrigger(trigger());

  return { onApply };
}

const openFilter = async () => {
  const opened = await openDialogByClick(/^Filter by/, LABEL);
  await waitFor(() => expect(field()).toHaveFocus());
  return opened;
};

beforeEach(() => {
  stubClientRects();
});

describe('component: TextFilterPopover', () => {
  describe('the trigger', () => {
    it('should show a search glyph and a caret, unlit, with no term', () => {
      renderFilter();

      expect(trigger()).toHaveAccessibleName(LABEL);
      expect(trigger()).not.toHaveClass('is-selected');
      expect(glyphClasses(trigger())).toEqual([
        expect.stringContaining('tabler-icon-search'),
        expect.stringContaining('tabler-icon-caret-down-filled'),
      ]);
    });

    it('should be lit and named with the term once one is on', () => {
      renderFilter('lamb');

      expect(trigger()).toHaveAccessibleName(`${LABEL}: lamb`);
      expect(trigger()).toHaveClass('is-selected');
    });

    it.each([
      { value: '', tooltip: LABEL },
      { value: 'lamb', tooltip: `${LABEL}: lamb` },
    ])('should hint "$tooltip"', async ({ value, tooltip }) => {
      renderFilter(value);

      await userEvent.hover(trigger());

      await waitFor(() =>
        expect(trigger()).toHaveAccessibleDescription(tooltip)
      );
    });
  });

  describe('the panel', () => {
    it('should open flush with the end of its trigger, less the inset', async () => {
      renderFilter();

      const opened = await openFilter();

      expect(opened).toHaveAttribute('data-variant', 'flush');
      expect(opened).toHaveAttribute('data-align', 'end');
      expect(opened).toHaveAttribute('data-end-inset');
    });

    it('should focus a text field described by the help line', async () => {
      renderFilter();
      await openFilter();

      expect(field()).toHaveAttribute('type', 'text');
      expect(field()).toHaveAttribute('placeholder', 'Type a search term…');
      expect(field()).toHaveAccessibleDescription(HELP);
    });

    it('should start from the term that is on at each opening', async () => {
      renderFilter('lamb');
      await openFilter();
      expect(field()).toHaveValue('lamb');

      await userEvent.type(field(), 'ert');
      expect(field()).toHaveValue('lambert');
      await userEvent.keyboard('{Escape}');
      await expectClosedOn(dialog, trigger);
      await openFilter();

      expect(field()).toHaveValue('lamb');
    });
  });

  describe('applying', () => {
    it.each([
      { by: 'Apply', apply: () => userEvent.click(button('Apply')) },
      { by: 'Enter', apply: () => userEvent.keyboard('{Enter}') },
    ])(
      'should give the trimmed term by $by, close and focus the trigger',
      async ({ apply }) => {
        const { onApply } = renderFilter();
        await openFilter();

        await userEvent.type(field(), ' jackson lamb ');
        await apply();

        expect(onApply).toHaveBeenCalledExactlyOnceWith('jackson lamb');
        await expectClosedOn(dialog, trigger);
      },
    );

    it.each(['', '   '])(
      'should give no term when the field holds "%s"',
      async (text) => {
        const { onApply } = renderFilter('lamb');
        await openFilter();

        await userEvent.clear(field());
        if (text) await userEvent.type(field(), text);
        await userEvent.click(button('Apply'));

        expect(onApply).toHaveBeenCalledExactlyOnceWith('');
        await expectClosedOn(dialog, trigger);
      },
    );
  });

  describe('Clear', () => {
    it('should give no term, close and focus the trigger', async () => {
      const { onApply } = renderFilter('lamb');
      await openFilter();

      await userEvent.click(button('Clear'));

      expect(onApply).toHaveBeenCalledExactlyOnceWith('');
      await expectClosedOn(dialog, trigger);
    });

    it('should be off while the field is blank', async () => {
      const { onApply } = renderFilter();
      await openFilter();
      expect(button('Clear')).toHaveAttribute('aria-disabled', 'true');

      await userEvent.type(field(), '  ');
      expect(button('Clear')).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(button('Clear'));
      expect(onApply).not.toHaveBeenCalled();

      await userEvent.type(field(), 'l');
      expect(button('Clear')).toBeEnabled();
      expect(button('Clear')).not.toHaveAttribute('aria-disabled');
    });
  });

  it.each([
    { by: 'Escape', close: () => userEvent.keyboard('{Escape}') },
    { by: 'a press outside', close: () => closeFromOutside(dialog) },
  ])(
    'should keep the term that is on when $by closes it',
    async ({ close }) => {
      const { onApply } = renderFilter('lamb');
      await openFilter();

      await userEvent.type(field(), 'ert');
      await close();

      await expectClosedOn(dialog, trigger);
      expect(onApply).not.toHaveBeenCalled();
    },
  );
});

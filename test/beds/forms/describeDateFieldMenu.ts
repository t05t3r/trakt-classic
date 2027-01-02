import { expectClosedOn } from '$test/beds/menus/expectClosedOn.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { applyDateField } from '$test/beds/forms/applyDateField.ts';
import { DATE_FIELD_CLOSES } from '$test/beds/forms/DATE_FIELD_CLOSES.ts';
import { dateField } from '$test/beds/forms/dateField.ts';
import { dateFieldDialog } from '$test/beds/forms/dateFieldDialog.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { fireEvent, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

type DescribeDateFieldMenuProps<T> = {
  name: string;
  label: string;
  trigger: () => HTMLElement | Promise<HTMLElement>;
  open: () => Promise<() => ReadonlyArray<T>>;
  appliedAt: (date: Date) => T;
  focusAfterApply: () => HTMLElement | Promise<HTMLElement>;
};

export function describeDateFieldMenu<T>(
  { name, label, trigger, open, appliedAt, focusAfterApply }:
    DescribeDateFieldMenuProps<T>,
) {
  const fieldDialog = () => dateFieldDialog(label);
  const field = () => dateField(label);

  describe(name, () => {
    it('should close the menu, open the field and apply nothing', async () => {
      const applied = await open();

      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument()
      );
      expect(fieldDialog()).toBeVisible();
      await waitNegativeClaim();
      expect(applied()).toEqual([]);
    });

    it('should apply the current minute on Apply at the default and close', async () => {
      fixNow(new Date('2026-03-15T09:41:27.000Z'));
      const applied = await open();

      await applyDateField();

      await waitFor(() =>
        expect(applied()).toEqual([
          appliedAt(new Date('2026-03-15T09:41:00.000Z')),
        ])
      );
      await waitFor(() => expect(fieldDialog()).not.toBeInTheDocument());
    });

    it('should apply a past date on Apply and move the focus on', async () => {
      const applied = await open();

      await fireEvent.input(field(), { target: { value: '2026-01-15T12:00' } });
      await applyDateField();

      await waitFor(() =>
        expect(applied()).toEqual([
          appliedAt(new Date('2026-01-15T12:00:00.000Z')),
        ])
      );
      await expectClosedOn(fieldDialog, focusAfterApply);
    });

    it('should apply nothing for a future date and stay open', async () => {
      fixNow(new Date('2026-03-15T09:41:27.000Z'));
      const applied = await open();

      await fireEvent.input(field(), { target: { value: '2026-03-15T09:42' } });
      await applyDateField();
      await waitNegativeClaim();

      expect(applied()).toEqual([]);
      expect(fieldDialog()).toBeVisible();
    });

    it('should keep the trigger inert while the field is open', async () => {
      await open();
      const control = await trigger();

      expect(control).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      await waitFor(() => expect(fieldDialog()).not.toBeInTheDocument());

      expect(control).not.toHaveAttribute('aria-disabled');
    });

    it.each(DATE_FIELD_CLOSES)(
      'should return the focus to the trigger on $name and apply nothing',
      async ({ close }) => {
        const applied = await open();

        await close();

        await expectClosedOn(fieldDialog, trigger);
        await waitNegativeClaim();
        expect(applied()).toEqual([]);
      },
    );
  });
}

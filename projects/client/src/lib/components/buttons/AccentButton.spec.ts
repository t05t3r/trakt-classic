import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { describeSharedButton } from '$test/beds/buttons/describeSharedButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { mountForm } from '$test/beds/forms/mountForm.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AccentButton from './AccentButton.svelte';

const NAME = 'component: AccentButton';

describeSharedButton({
  name: NAME,
  renderButton: (props) => renderComponent(AccentButton, { props }),
});

describe(NAME, () => {
  const button = () => screen.getByRole('button', { name: /^Send/ });

  it('should submit its form when pressed as a submit button', async () => {
    const { form, onsubmit } = mountForm();
    render(AccentButton, {
      props: { label: 'Send', type: 'submit', form: form.id },
    });

    await userEvent.click(button());

    expect(onsubmit).toHaveBeenCalledOnce();
  });

  it.each([
    { state: 'busy', props: { isBusy: true } },
    { state: 'blocked with no reason', props: { blocked: true } },
    { state: 'blocked with a reason', props: { blocked: 'Pick a reason.' } },
  ])(
    'should submit nothing on a press or a key while $state',
    async ({ props }) => {
      const { form, onsubmit } = mountForm();
      const onclick = vi.fn();
      render(AccentButton, {
        props: {
          label: 'Send',
          type: 'submit',
          form: form.id,
          onclick,
          ...props,
        },
      });

      await userEvent.click(button());
      await userEvent.keyboard('{Enter}');

      expect(onsubmit).not.toHaveBeenCalled();
      expect(onclick).not.toHaveBeenCalled();
    },
  );

  it('should keep the focus, its name and its text once busy, under a spinner, and not dim', async () => {
    const { rerender } = render(AccentButton, { props: { label: 'Send' } });
    await userEvent.click(button());

    await rerender({ label: 'Send', isBusy: true });

    expect(button()).toHaveFocus();
    expect(button()).toHaveAccessibleName('Send');
    expect(button()).toHaveTextContent(/^Send$/);
    expect(button()).toHaveAttribute('aria-busy', 'true');
    expect(button()).toHaveAttribute('aria-disabled', 'true');
    expect(button()).not.toHaveClass('is-blocked');
    expect(pendingSpinnerOf(button())).not.toBeNull();
  });

  it('should show no spinner and take presses again once no longer busy', async () => {
    const onclick = vi.fn();
    const { rerender } = render(AccentButton, {
      props: { label: 'Send', isBusy: true, onclick },
    });

    await rerender({ label: 'Send', isBusy: false, onclick });
    await userEvent.click(button());

    expect(onclick).toHaveBeenCalledOnce();
    expect(button()).toHaveAttribute('aria-busy', 'false');
    expect(button()).not.toHaveAttribute('aria-disabled');
    expect(pendingSpinnerOf(button())).toBeNull();
  });

  it('should show no tooltip while not blocked', () => {
    render(AccentButton, { props: { label: 'Send' } });

    expect(readHint(button())).toBeUndefined();
  });
});

import TextAreaHost from '$test/beds/forms/TextAreaHost.svelte';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import TextArea from './TextArea.svelte';

describe('component: TextArea', () => {
  const field = () => screen.getByRole('textbox', { name: 'Message' });

  it('should be a field of four rows named by its label', () => {
    render(TextArea, { props: { label: 'Message', value: '' } });

    expect(field().tagName).toBe('TEXTAREA');
    expect(field()).toHaveAttribute('rows', '4');
  });

  it('should show its value and write what is typed back to its parent', async () => {
    render(TextAreaHost);

    expect(field()).toHaveValue('Spoils');

    await userEvent.type(field(), ' the end');

    expect(screen.getByTestId('value')).toHaveTextContent('Spoils the end');
  });

  it('should show a value its parent sets', async () => {
    render(TextAreaHost);

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(field()).toHaveValue('');
  });

  it('should spread the rest of its props on the field', () => {
    render(TextArea, {
      props: {
        label: 'Message',
        value: '',
        placeholder: 'Provide details',
        readonly: true,
      },
    });

    expect(field()).toHaveAttribute('placeholder', 'Provide details');
    expect(field()).toHaveAttribute('readonly');
  });
});

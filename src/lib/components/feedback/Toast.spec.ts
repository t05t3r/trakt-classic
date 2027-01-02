import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Toast from './Toast.svelte';

describe('component: Toast', () => {
  it('should show its message', () => {
    render(Toast, {
      props: { message: 'Could not save.', tone: 'error', onDismiss: vi.fn() },
    });

    expect(screen.getByText('Could not save.')).toBeVisible();
  });

  it.each(['error', 'success'] as const)(
    'should take the %s tone',
    (tone) => {
      const { container } = render(Toast, {
        props: { message: 'Link copied.', tone, onDismiss: vi.fn() },
      });

      expect(container.querySelector('.trakt-toast'))
        .toHaveAttribute('data-tone', tone);
    },
  );

  it('should name its dismiss button in a tooltip on a hover', async () => {
    stubClientRects();
    renderComponent(Toast, {
      props: { message: 'Link copied.', tone: 'success', onDismiss: vi.fn() },
    });
    const dismiss = screen.getByRole('button', { name: 'Dismiss' });

    await userEvent.hover(dismiss);

    await waitFor(() => expect(dismiss).toHaveAccessibleDescription('Dismiss'));
  });

  it('should call onDismiss from the dismiss button', async () => {
    const onDismiss = vi.fn();
    render(Toast, {
      props: { message: 'Could not save.', tone: 'error', onDismiss },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

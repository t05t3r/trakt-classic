import { renderInDialog } from '#test/beds/dialogs/renderInDialog.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import SearchPanelKeys from './SearchPanelKeys.svelte';

function renderKeys({
  platform = 'Linux x86_64',
  hasColumns = false,
}: {
  platform?: string;
  hasColumns?: boolean;
} = {}) {
  const spy = vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform);
  onTestFinished(() => spy.mockRestore());

  renderInDialog(SearchPanelKeys, { hasColumns });
}

// A key drawn as a glyph takes its name from it.
const nameOf = (key: Element) =>
  key.querySelector('[role="img"]')?.getAttribute('aria-label') ?? key.textContent?.trim();

const hints = () =>
  screen
    .getAllByRole('listitem')
    .map((hint) => [
      Array.from(hint.querySelectorAll('kbd'), nameOf).join('+'),
      hint.querySelector('.key-hint-label')?.textContent,
    ]);

describe('component: SearchPanelKeys', () => {
  it('should name each key and what it does', () => {
    renderKeys();

    expect(hints()).toEqual([
      ['Up+Down', 'Move'],
      ['Enter', 'Open'],
      ['Ctrl+Enter', 'New tab'],
      ['Backspace', 'Remove recent'],
      ['Esc', 'Close'],
    ]);
  });

  it('should add Left and Right while two columns show', () => {
    renderKeys({ hasColumns: true });

    expect(hints()).toEqual([
      ['Up+Down', 'Move'],
      ['Left+Right', 'Column'],
      ['Enter', 'Open'],
      ['Ctrl+Enter', 'New tab'],
      ['Backspace', 'Remove recent'],
      ['Esc', 'Close'],
    ]);
  });

  it.each([
    { platform: 'MacIntel', keys: 'Cmd+Enter' },
    { platform: 'iPad', keys: 'Cmd+Enter' },
    { platform: 'Win32', keys: 'Ctrl+Enter' },
    { platform: 'Linux x86_64', keys: 'Ctrl+Enter' },
  ])('should open a new tab with $keys on $platform', ({ platform, keys }) => {
    renderKeys({ platform });

    expect(hints()).toContainEqual([keys, 'New tab']);
  });

  it('should draw the Backspace key as its glyph', () => {
    renderKeys();

    expect(screen.getByRole('img', { name: 'Backspace' })).toBeInTheDocument();
    expect(screen.queryByText('Backspace')).not.toBeInTheDocument();
  });

  it('should close the panel from its Esc hint, its one button', async () => {
    renderKeys();
    const dialog = screen.getByRole('dialog', { name: 'Dialog' });
    const button = screen.getByRole('button');
    expect(button).toHaveAccessibleName('Esc Close');

    await userEvent.click(button);

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });
});

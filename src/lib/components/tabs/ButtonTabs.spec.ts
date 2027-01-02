import { setDocumentDirection } from '#test/beds/direction/setDocumentDirection.ts';
import { paragraphSnippet } from '#test/beds/text/paragraphSnippet.ts';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ButtonTabs from './ButtonTabs.svelte';

const TABS = [
  { value: 'regulars', label: 'Series Regulars' },
  { value: 'guest', label: 'Guest Stars' },
  { value: 'crew', label: 'Crew' },
];

function renderTabs(
  props: {
    value?: string;
    tabs?: typeof TABS;
  } = {},
) {
  const onValueChange = vi.fn();
  render(ButtonTabs, {
    props: {
      label: 'Actors',
      tabs: TABS,
      value: 'regulars',
      onValueChange,
      children: paragraphSnippet('Pane'),
      ...props,
    },
  });

  return { onValueChange };
}

describe('component: ButtonTabs', () => {
  it('should name its tablist by the label', () => {
    renderTabs();

    expect(screen.getByRole('tablist', { name: 'Actors' })).toBeVisible();
  });

  it('should render each tab as a button, selecting the active one', () => {
    renderTabs({ value: 'guest' });

    const tabs = screen.getAllByRole('tab');

    expect(tabs.map((tab) => tab.tagName)).toEqual([
      'BUTTON',
      'BUTTON',
      'BUTTON',
    ]);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('should hold one tabpanel that every tab controls', () => {
    renderTabs();

    const panel = screen.getByRole('tabpanel');

    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    expect(panel.id).not.toBe('');
    expect(
      screen.getAllByRole('tab').map((tab) =>
        tab.getAttribute('aria-controls')
      ),
    ).toEqual([panel.id, panel.id, panel.id]);
  });

  it('should label the tabpanel by the active tab', () => {
    renderTabs({ value: 'crew' });

    expect(screen.getByRole('tabpanel', { name: 'Crew' }))
      .toBeVisible();
  });

  it('should render its children in the tabpanel', () => {
    renderTabs();

    expect(screen.getByRole('tabpanel')).toHaveTextContent(/^Pane$/);
  });

  it('should make the active tab the only one Tab reaches', () => {
    renderTabs({ value: 'guest' });

    expect(
      screen.getAllByRole('tab').map((tab) => tab.getAttribute('tabindex')),
    ).toEqual(['-1', '0', '-1']);
  });

  it('should pass the value of a clicked tab on', async () => {
    const { onValueChange } = renderTabs();

    await userEvent.click(screen.getByRole('tab', { name: 'Crew' }));

    expect(onValueChange.mock.calls).toEqual([['crew']]);
  });

  it('should pass the value of the active tab on when it is clicked', async () => {
    const { onValueChange } = renderTabs({ value: 'crew' });

    await userEvent.click(screen.getByRole('tab', { name: 'Crew' }));

    expect(onValueChange.mock.calls).toEqual([['crew']]);
  });

  it('should render a single tab as a tablist of one', () => {
    renderTabs({
      tabs: [{ value: 'cast', label: 'Cast' }],
      value: 'cast',
    });

    const tablist = screen.getByRole('tablist', { name: 'Actors' });

    expect(tablist.querySelectorAll('[role="tab"]')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Cast', selected: true }))
      .toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tabpanel', { name: 'Cast' }))
      .toHaveTextContent(/^Pane$/);
  });

  describe('when no tab holds the value', () => {
    it('should select the first tab and keep it reachable', () => {
      renderTabs({ value: 'unknown' });

      const tabs = screen.getAllByRole('tab');

      expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
        'true',
        'false',
        'false',
      ]);
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual([
        '0',
        '-1',
        '-1',
      ]);
    });

    it('should name the tabpanel by the first tab and render its children', () => {
      renderTabs({ value: 'unknown' });

      expect(screen.getByRole('tabpanel', { name: 'Series Regulars' }))
        .toHaveTextContent(/^Pane$/);
    });

    it('should report the first tab when it is clicked', async () => {
      const { onValueChange } = renderTabs({ value: 'unknown' });

      await userEvent.click(
        screen.getByRole('tab', { name: 'Series Regulars' }),
      );

      expect(onValueChange.mock.calls).toEqual([['regulars']]);
    });
  });

  it('should leave the tabpanel unnamed and empty when there are no tabs', () => {
    renderTabs({ tabs: [] });

    const panel = screen.getByRole('tabpanel');

    expect(panel).not.toHaveAttribute('aria-labelledby');
    expect(panel).toBeEmptyDOMElement();
  });

  describe('from the keyboard', () => {
    it('should move to and select the next tab on ArrowRight', async () => {
      const { onValueChange } = renderTabs();

      screen.getByRole('tab', { name: 'Series Regulars' }).focus();
      await userEvent.keyboard('{ArrowRight}');

      expect(screen.getByRole('tab', { name: 'Guest Stars' }))
        .toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['guest']]);
    });

    it('should wrap from the last tab to the first on ArrowRight', async () => {
      const { onValueChange } = renderTabs({ value: 'crew' });

      screen.getByRole('tab', { name: 'Crew' }).focus();
      await userEvent.keyboard('{ArrowRight}');

      expect(screen.getByRole('tab', { name: 'Series Regulars' }))
        .toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['regulars']]);
    });

    it('should move to and select the previous tab on ArrowLeft', async () => {
      const { onValueChange } = renderTabs({ value: 'crew' });

      screen.getByRole('tab', { name: 'Crew' }).focus();
      await userEvent.keyboard('{ArrowLeft}');

      expect(screen.getByRole('tab', { name: 'Guest Stars' }))
        .toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['guest']]);
    });

    it('should wrap from the first tab to the last on ArrowLeft', async () => {
      const { onValueChange } = renderTabs();

      screen.getByRole('tab', { name: 'Series Regulars' }).focus();
      await userEvent.keyboard('{ArrowLeft}');

      expect(screen.getByRole('tab', { name: 'Crew' })).toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['crew']]);
    });

    it('should move to and select the first tab on Home', async () => {
      const { onValueChange } = renderTabs({ value: 'crew' });

      screen.getByRole('tab', { name: 'Crew' }).focus();
      await userEvent.keyboard('{Home}');

      expect(screen.getByRole('tab', { name: 'Series Regulars' }))
        .toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['regulars']]);
    });

    it('should move to and select the last tab on End', async () => {
      const { onValueChange } = renderTabs();

      screen.getByRole('tab', { name: 'Series Regulars' }).focus();
      await userEvent.keyboard('{End}');

      expect(screen.getByRole('tab', { name: 'Crew' })).toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([['crew']]);
    });

    it.each([
      { key: 'ArrowRight', name: 'Series Regulars', next: 'regulars' },
      { key: 'ArrowLeft', name: 'Crew', next: 'crew' },
    ])(
      'should follow a right-to-left document on $key',
      async ({ key, name, next }) => {
        setDocumentDirection('rtl');
        const { onValueChange } = renderTabs({ value: 'guest' });

        screen.getByRole('tab', { name: 'Guest Stars' }).focus();
        await userEvent.keyboard(`{${key}}`);

        expect(screen.getByRole('tab', { name })).toHaveFocus();
        expect(onValueChange.mock.calls).toEqual([[next]]);
      },
    );

    it('should report every target of a burst the value has not caught up with', async () => {
      const { onValueChange } = renderTabs();

      screen.getByRole('tab', { name: 'Series Regulars' }).focus();
      await userEvent.keyboard('{ArrowRight>4/}');

      expect(screen.getByRole('tab', { name: 'Guest Stars' }))
        .toHaveFocus();
      expect(onValueChange.mock.calls).toEqual([
        ['guest'],
        ['crew'],
        ['regulars'],
        ['guest'],
      ]);
    });

    it('should keep the page from scrolling on the keys it handles', async () => {
      renderTabs();

      const handled = await fireEvent.keyDown(
        screen.getByRole('tab', { name: 'Series Regulars' }),
        { key: 'End' },
      );

      expect(handled).toBe(false);
    });

    it.each(['altKey', 'metaKey', 'ctrlKey'])(
      'should leave an arrow key alone while %s is held',
      async (modifier) => {
        const { onValueChange } = renderTabs();
        const tab = screen.getByRole('tab', { name: 'Series Regulars' });

        tab.focus();
        const handled = await fireEvent.keyDown(tab, {
          key: 'ArrowLeft',
          [modifier]: true,
        });

        expect(handled).toBe(true);
        expect(tab).toHaveFocus();
        expect(onValueChange).not.toHaveBeenCalled();
      },
    );

    it('should leave other keys alone', async () => {
      const { onValueChange } = renderTabs();
      const tab = screen.getByRole('tab', { name: 'Series Regulars' });

      tab.focus();
      const handled = await fireEvent.keyDown(tab, { key: 'ArrowDown' });

      expect(handled).toBe(true);
      expect(tab).toHaveFocus();
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });
});

import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ChoiceMenu from './ChoiceMenu.svelte';
import type { ChoiceMenuProps } from './_internal/ChoiceMenuProps.ts';

type Kind = 'movie' | 'show';

type ChoiceProps = ChoiceMenuProps<Kind>;

const PROPS: Omit<Extract<ChoiceProps, { all?: undefined }>, 'changed'> = {
  label: 'Type',
  prefix: 'Type:',
  value: 'show',
  choices: [
    { value: 'movie', label: 'Movies' },
    { value: 'show', label: 'Shows' },
  ],
  onChange: NOOP_FN,
};

const COUNTED: ChoiceProps['choices'] = [
  { value: 'movie', label: 'Movies', count: 62 },
  { value: 'show', label: 'Shows', count: 0 },
];

// Taken per shape, so an override keeps `value` paired with its `all`.
type ChoiceOverrides<P = ChoiceProps> = P extends ChoiceProps
  ? Partial<Omit<P, 'onChange' | 'all'>> & Pick<P, 'all'>
  : never;

function renderMenu(props: ChoiceOverrides = {}) {
  const onChange = vi.fn();
  renderComponent(ChoiceMenu<Kind>, {
    props: { ...PROPS, onChange, ...props },
  });
  return { onChange };
}

const openMenu = (name: string) => openMenuByClick(name, 'Type');
const trigger = () => screen.getByRole('button', { name: 'Type: Shows' });

beforeEach(() => {
  stubClientRects();
});

describe('component: ChoiceMenu', () => {
  it('should name its trigger by its prefix and the current choice, its text', () => {
    renderMenu();

    expect(screen.getByRole('button', { name: 'Type: Shows' }))
      .toHaveTextContent(/^Type: Shows$/);
  });

  it('should give a labelled trigger the boxed look and no tooltip', () => {
    renderMenu();

    expect(trigger()).toHaveAttribute('data-variant', 'default');
    expect(readHint(trigger())).toBeUndefined();
  });

  it('should show the current choice alone in the title look, its prefix in the name', () => {
    renderMenu({ variant: 'title' });

    expect(trigger()).toHaveAttribute('data-variant', 'title');
    expect(trigger()).toHaveTextContent(/^Shows$/);
    expect(readHint(trigger())).toBeUndefined();
  });

  it.each([
    { value: 'movie' as const, name: 'Type: Movies 62' },
    { value: 'show' as const, name: 'Type: Shows 0' },
    { value: null, name: 'Type: All Types' },
  ])(
    "should show the current choice's count on its trigger, here $name",
    ({ value, name }) => {
      renderMenu({ value, all: 'All Types', choices: COUNTED });

      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    },
  );

  it.each([
    { look: 'icon', props: { icon: glyphSnippet } },
    { look: 'title', props: { variant: 'title' as const } },
  ])("should leave the count out of the $look look's name", ({ props }) => {
    renderMenu({ ...props, choices: COUNTED });

    expect(trigger()).toBeInTheDocument();
  });

  it('should list the choices in their order with the current one checked', async () => {
    renderMenu();

    await openMenu('Type: Shows');

    expect(readMenuRows('menuitemradio')).toEqual(['Movies', 'Shows']);
    expect(readCheckedMenuRow()).toBe('Shows');
  });

  it("should show each choice's count in its row, a 0 too, and none without one", async () => {
    renderMenu({ all: 'All Types', choices: COUNTED });

    await openMenu('Type: Shows 0');

    expect(readMenuRows('menuitemradio'))
      .toEqual(['All Types', 'Movies 62', 'Shows 0']);
    expect(screen.getByRole('menuitemradio', { name: 'Movies 62' }))
      .toBeInTheDocument();
  });

  it('should report a choice picked from another row', async () => {
    const { onChange } = renderMenu();
    await openMenu('Type: Shows');

    await pickMenuRadio('Movies');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('movie');
  });

  it('should report nothing when the current choice is picked again', async () => {
    const { onChange } = renderMenu();
    await openMenu('Type: Shows');

    await pickMenuRadio('Shows');
    await waitNegativeClaim();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should call onRepick when the current choice is picked again', async () => {
    const onRepick = vi.fn();
    const { onChange } = renderMenu({ onRepick });
    await openMenu('Type: Shows');

    await pickMenuRadio('Shows');

    expect(onRepick).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should not call onRepick when another choice is picked', async () => {
    const onRepick = vi.fn();
    const { onChange } = renderMenu({ onRepick });
    await openMenu('Type: Shows');

    await pickMenuRadio('Movies');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('movie');
    expect(onRepick).not.toHaveBeenCalled();
  });

  it('should pass its height limit to the menu', async () => {
    renderMenu({ isLimited: true });

    const menu = await openMenu('Type: Shows');

    expect(menu).toHaveAttribute('data-limited');
  });

  it.each(['start', 'end'] as const)(
    'should pass its %s alignment to the menu',
    async (align) => {
      renderMenu({ align });

      const menu = await openMenu('Type: Shows');

      expect(menu).toHaveAttribute('data-align', align);
    },
  );

  it.each([
    { look: 'text', props: {}, inset: false },
    { look: 'title', props: { variant: 'title' as const }, inset: false },
    { look: 'icon', props: { icon: glyphSnippet }, inset: true },
  ])(
    'should mark the end inset of its menu only under an icon, here on the $look trigger',
    async ({ props, inset }) => {
      renderMenu({ align: 'end', ...props });

      const menu = await openMenu('Type: Shows');

      expect(menu.hasAttribute('data-end-inset')).toBe(inset);
    },
  );

  describe('with an icon', () => {
    it('should show the icon and the caret alone on an icon trigger, named by its prefix and the choice', () => {
      renderMenu({ icon: glyphSnippet });

      expect(trigger()).toHaveAttribute('data-variant', 'icon');
      expect(glyphClasses(trigger())).toEqual([
        'glyph',
        expect.stringContaining('tabler-icon-caret-down-filled'),
      ]);
      expect(trigger()).toHaveTextContent(/^$/);
    });

    it('should keep the icon trigger over the title look', () => {
      renderMenu({ icon: glyphSnippet, variant: 'title' });

      expect(trigger()).toHaveAttribute('data-variant', 'icon');
    });

    it('should show the current choice in its tooltip', async () => {
      renderMenu({ icon: glyphSnippet });

      expect(await hoverTooltipLines(trigger())).toEqual(['Shows']);
    });

    it('should give no tooltip while the value matches no choice', () => {
      renderMenu({ icon: glyphSnippet, value: 'movie', choices: [] });

      expect(readHint(screen.getByRole('button', { name: 'Type:' })))
        .toBeUndefined();
    });
  });

  describe('with an All row', () => {
    it('should list the All row first and check it under no choice', async () => {
      renderMenu({ value: null, all: 'All Types' });

      await openMenu('Type: All Types');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['All Types', 'Movies', 'Shows']);
      expect(readCheckedMenuRow()).toBe('All Types');
    });

    it('should report no choice when the All row is picked from another', async () => {
      const { onChange } = renderMenu({ all: 'All Types' });
      await openMenu('Type: Shows');

      await pickMenuRadio('All Types');

      expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
    });

    it('should report nothing when the All row is picked again', async () => {
      const { onChange } = renderMenu({ value: null, all: 'All Types' });
      await openMenu('Type: All Types');

      await pickMenuRadio('All Types');
      await waitNegativeClaim();

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('with grouped choices', () => {
    type View = 'personal' | 'liked-personal' | 'liked-official';

    const GROUPED: ChoiceMenuProps<View>['choices'] = [
      { value: 'personal', label: 'Personal', group: 'Lists' },
      { value: 'liked-personal', label: 'Personal', group: 'Liked' },
      { value: 'liked-official', label: 'Official', group: 'Liked' },
    ];

    function renderGrouped(all?: string) {
      const onChange = vi.fn();
      const rows = all === undefined
        ? { value: 'personal' as const, onChange }
        : { value: null, all, onChange };
      renderComponent(ChoiceMenu<View>, {
        props: {
          label: 'View',
          prefix: 'View:',
          choices: GROUPED,
          ...rows,
        },
      });
      return { onChange };
    }

    it('should list each run under its heading, named by it', async () => {
      renderGrouped();

      await openMenuByClick('View: Personal', 'View');

      expect(screen.getByText('Lists')).toBeInTheDocument();
      expect(screen.getByText('Liked')).toBeInTheDocument();
      expect(readMenuRows(
        'menuitemradio',
        screen.getByRole('group', { name: 'Lists' }),
      )).toEqual(['Personal']);
      expect(readMenuRows(
        'menuitemradio',
        screen.getByRole('group', { name: 'Liked' }),
      )).toEqual(['Personal', 'Official']);
    });

    it('should put a separator between the runs', async () => {
      renderGrouped();

      await openMenuByClick('View: Personal', 'View');

      expect(screen.getAllByRole('separator')).toHaveLength(1);
    });

    it('should check one row across the groups', async () => {
      renderGrouped();

      await openMenuByClick('View: Personal', 'View');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['Personal', 'Personal', 'Official']);
      expect(readCheckedMenuRow()).toBe('Personal');
      expect(readCheckedMenuRow(screen.getByRole('group', { name: 'Lists' })))
        .toBe('Personal');
    });

    it('should report a choice picked from another group', async () => {
      const { onChange } = renderGrouped();
      await openMenuByClick('View: Personal', 'View');

      await pickMenuRadio('Official');

      expect(onChange).toHaveBeenCalledExactlyOnceWith('liked-official');
    });

    it('should lead with the All row, under no heading', async () => {
      renderGrouped('All Lists');

      await openMenuByClick('View: All Lists', 'View');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['All Lists', 'Personal', 'Personal', 'Official']);
      expect(readCheckedMenuRow()).toBe('All Lists');
      expect(readMenuRows(
        'menuitemradio',
        screen.getByRole('group', { name: 'Lists' }),
      )).toEqual(['Personal']);
      expect(readMenuRows(
        'menuitemradio',
        screen.getByRole('group', { name: 'Liked' }),
      )).toEqual(['Personal', 'Official']);
      expect(screen.getAllByRole('separator')).toHaveLength(2);
    });
  });

  describe('with a choice that starts a run', () => {
    const SPLIT: ChoiceProps['choices'] = [
      { value: 'movie', label: 'Movies' },
      { value: 'show', label: 'Shows', startsRun: true },
    ];

    it('should put a separator before it, with no heading', async () => {
      renderMenu({ choices: SPLIT });

      const menu = await openMenu('Type: Shows');

      const groups = screen.getAllByRole('group');
      expect(groups.map((group) => readMenuRows('menuitemradio', group)))
        .toEqual([['Movies'], ['Shows']]);
      expect(groups.map((group) => group.getAttribute('aria-labelledby')))
        .toEqual([null, null]);
      expect(screen.getAllByRole('separator')).toHaveLength(1);
      expect(menu).toHaveTextContent(/^Movies\s*Shows$/);
    });

    it('should check one row across the runs', async () => {
      renderMenu({ choices: SPLIT });

      await openMenu('Type: Shows');

      expect(screen.getAllByRole('menuitemradio', { checked: true }))
        .toHaveLength(1);
      expect(readCheckedMenuRow()).toBe('Shows');
    });

    it('should report a choice picked from the other run', async () => {
      const { onChange } = renderMenu({ choices: SPLIT });
      await openMenu('Type: Shows');

      await pickMenuRadio('Movies');

      expect(onChange).toHaveBeenCalledExactlyOnceWith('movie');
    });

    it('should cross the separator with the arrow keys', async () => {
      renderMenu({ choices: SPLIT });
      await openMenuFromKeyboard(trigger(), 'Movies');

      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitemradio', { name: 'Shows' }))
        .toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');

      expect(screen.getByRole('menuitemradio', { name: 'Movies' }))
        .toHaveFocus();
    });

    it('should draw no separator above the first row', async () => {
      renderMenu({ choices: SPLIT.slice(1) });

      await openMenu('Type: Shows');

      expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    });
  });

  it('should draw no heading or separator for ungrouped choices', async () => {
    renderMenu({ all: 'All Types' });

    await openMenu('Type: Shows');

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('group').map((group) =>
        group.getAttribute('aria-labelledby')
      ),
    ).toEqual([null]);
  });

  it.each(
    [
      { kind: 'text', icon: undefined },
      { kind: 'icon', icon: glyphSnippet },
    ].flatMap((triggerKind) =>
      [true, false].map((changed) => ({ ...triggerKind, changed }))
    ),
  )(
    'should light the $kind trigger while changed is $changed',
    ({ icon, changed }) => {
      renderMenu({ icon, changed });

      expect(isTriggerChanged('Type: Shows')).toBe(changed);
    },
  );
});

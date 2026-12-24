import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SearchListsMenu from './SearchListsMenu.svelte';

function renderMenu(value: ApiListsType) {
  const onChange = vi.fn();
  renderComponent(SearchListsMenu, { props: { value, onChange } });
  return { onChange };
}

beforeEach(() => {
  stubClientRects();
});

describe('section: SearchListsMenu', () => {
  it.each(
    [
      ['all', 'All lists'],
      ['personal', 'Personal'],
      ['official', 'Official'],
    ] as const,
  )(
    'should list the three kinds of lists with %s checked, the trigger naming it',
    async (value, label) => {
      renderMenu(value);

      await openMenuByClick(`Lists: ${label}`, 'Lists');

      expect(readMenuRows('menuitemradio')).toEqual([
        'All lists',
        'Personal',
        'Official',
      ]);
      expect(readCheckedMenuRow()).toBe(label);
    },
  );

  it('should show its name as the trigger text', () => {
    renderMenu('all');

    expect(screen.getByRole('button')).toHaveTextContent('Lists: All lists');
  });

  it.each(
    [
      { value: 'all', trigger: 'Lists: All lists', isChanged: false },
      { value: 'personal', trigger: 'Lists: Personal', isChanged: true },
      { value: 'official', trigger: 'Lists: Official', isChanged: true },
    ] as const,
  )(
    'should accent the trigger off All lists alone, on $value',
    ({ value, trigger, isChanged }) => {
      renderMenu(value);

      expect(isTriggerChanged(trigger)).toBe(isChanged);
    },
  );

  it('should hand a picked kind to its setter', async () => {
    const { onChange } = renderMenu('all');
    await openMenuByClick('Lists: All lists', 'Lists');

    await pickMenuRadio('Official');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('official');
  });
});

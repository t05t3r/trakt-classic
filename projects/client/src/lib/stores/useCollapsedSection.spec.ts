import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { describe, expect, it } from 'vitest';
import { useCollapsedSection } from './useCollapsedSection.ts';

const KEY = 'trakt-test-collapsed';

describe('store: useCollapsedSection', () => {
  it('should start expanded when nothing is stored', async () => {
    expect(await readKnown(useCollapsedSection(KEY).isCollapsed)).toBe(false);
  });

  it('should read a stored collapse first', async () => {
    safeLocalStorage.setItem(KEY, 'true');

    expect(await readKnown(useCollapsedSection(KEY).isCollapsed)).toBe(true);
  });

  it.each(['1', '"true"', '{}'])(
    'should start expanded when %s is stored',
    async (stored) => {
      safeLocalStorage.setItem(KEY, stored);

      expect(await readKnown(useCollapsedSection(KEY).isCollapsed)).toBe(
        false,
      );
    },
  );

  it('should emit the toggled state', async () => {
    const store = useCollapsedSection(KEY);

    store.toggle();

    expect(await readKnown(store.isCollapsed)).toBe(true);
  });

  it('should restore a toggled collapse in a new store, as after a reload', async () => {
    useCollapsedSection(KEY).toggle();

    expect(await readKnown(useCollapsedSection(KEY).isCollapsed)).toBe(true);
  });

  it('should restore a toggled expand in a new store, as after a reload', async () => {
    safeLocalStorage.setItem(KEY, 'true');
    useCollapsedSection(KEY).toggle();

    expect(await readKnown(useCollapsedSection(KEY).isCollapsed)).toBe(false);
  });

  it('should keep each key apart', async () => {
    useCollapsedSection(KEY).toggle();

    expect(await readKnown(useCollapsedSection('trakt-other').isCollapsed))
      .toBe(false);
  });
});

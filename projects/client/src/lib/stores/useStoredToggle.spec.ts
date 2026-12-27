import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { describe, expect, it } from 'vitest';
import { useStoredToggle } from './useStoredToggle.ts';

const KEY = 'trakt-test-toggle';

describe('store: useStoredToggle', () => {
  it('should start off when nothing is stored', async () => {
    expect(await readKnown(useStoredToggle(KEY).isOn)).toBe(false);
  });

  it('should read a stored choice first', async () => {
    safeLocalStorage.setItem(KEY, 'true');

    expect(await readKnown(useStoredToggle(KEY).isOn)).toBe(true);
  });

  it.each(['1', '"true"', '{}'])(
    'should start off when %s is stored',
    async (stored) => {
      safeLocalStorage.setItem(KEY, stored);

      expect(await readKnown(useStoredToggle(KEY).isOn)).toBe(
        false,
      );
    },
  );

  it('should emit the toggled state', async () => {
    const store = useStoredToggle(KEY);

    store.toggle();

    expect(await readKnown(store.isOn)).toBe(true);
  });

  it('should restore a choice switched on in a new store, as after a reload', async () => {
    useStoredToggle(KEY).toggle();

    expect(await readKnown(useStoredToggle(KEY).isOn)).toBe(true);
  });

  it('should restore a choice switched off in a new store, as after a reload', async () => {
    safeLocalStorage.setItem(KEY, 'true');
    useStoredToggle(KEY).toggle();

    expect(await readKnown(useStoredToggle(KEY).isOn)).toBe(false);
  });

  it('should keep each key apart', async () => {
    useStoredToggle(KEY).toggle();

    expect(await readKnown(useStoredToggle('trakt-other').isOn))
      .toBe(false);
  });
});

import { renderRemovableStore } from '#test/beds/store/renderRemovableStore.ts';
import { describe, expect, it } from 'vitest';
import { trackMounted } from './trackMounted.ts';

describe('util: trackMounted', () => {
  it('should be true until the component that called it is destroyed', async () => {
    const { store: isMounted, remove } = await renderRemovableStore(
      trackMounted,
    );
    expect(isMounted()).toBe(true);

    await remove();

    expect(isMounted()).toBe(false);
  });
});

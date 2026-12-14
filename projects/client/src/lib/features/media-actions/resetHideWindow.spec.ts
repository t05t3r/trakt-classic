import { HERETIC_HIDE_TARGET } from '$mocks/data/media-actions/HERETIC_HIDE_TARGET.ts';
import { SILO_HIDE_TARGET } from '$mocks/data/media-actions/SILO_HIDE_TARGET.ts';
import { HERETIC_HIDE_WRITE } from '$mocks/data/recommendations/HERETIC_HIDE_WRITE.ts';
import { SILO_HIDE_WRITE } from '$mocks/data/recommendations/SILO_HIDE_WRITE.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { resetHideWindow } from './resetHideWindow.ts';
import { useHideRecommendation } from './stores/useHideRecommendation.ts';

describe('resetHideWindow', () => {
  it('should let the next Hide through within 500 ms of the last accepted one', async () => {
    fixNow();
    const writes = recordWrites();
    const { hide } = await renderStore(useHideRecommendation);
    await hide(SILO_HIDE_TARGET);

    resetHideWindow();

    expect(await hide(HERETIC_HIDE_TARGET)).toBe(true);
    expect(writes).toEqual([SILO_HIDE_WRITE, HERETIC_HIDE_WRITE]);
  });
});

import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { renderListLike } from '$test/beds/media-actions/renderListLike.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { resetListLikeCounts } from './resetListLikeCounts.ts';

describe('resetListLikeCounts', () => {
  it('should show the read count again over a count a like stepped', async () => {
    const { like, likeCount } = await renderListLike(PERSONAL_MEDIA_LIST, 801);
    await like();
    expect(await firstValueFrom(likeCount)).toBe(802);

    resetListLikeCounts();

    expect(await firstValueFrom(likeCount)).toBe(801);
  });
});

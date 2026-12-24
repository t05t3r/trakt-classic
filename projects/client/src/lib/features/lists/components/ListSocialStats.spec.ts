import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { serveLikedLists } from '$test/beds/request/serveLikedLists.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { countStatTexts } from '$test/beds/stats/countStatTexts.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { LIST_LIKE_URL } from '$mocks/data/lists/LIST_LIKE_URL.ts';
import { LIST_SOCIAL_COUNTS } from '$mocks/data/lists/LIST_SOCIAL_COUNTS.ts';
import { LIKED_MEDIA_LIST } from '$mocks/data/lists/LIKED_MEDIA_LIST.ts';
import { LIKED_LISTS_URL } from '$mocks/data/users/LIKED_LISTS_URL.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ListSocialStats from './ListSocialStats.svelte';
import type { ListSocialStatsProps } from './ListSocialStatsProps.ts';

const LIKED_COUNTS = { ...LIST_SOCIAL_COUNTS, id: LIKED_MEDIA_LIST.id };

const OUTLINE_THUMB = [expect.stringMatching(/tabler-icon-thumb-up( |$)/)];
const FILLED_THUMB = [expect.stringContaining('tabler-icon-thumb-up-filled')];

async function renderStats(props: ListSocialStatsProps) {
  const rendered = renderComponent(ListSocialStats, {
    props,
    factory: useWaitForQueriesIdle,
  });
  const waitForQueriesIdle = await rendered.hooks;
  await waitForQueriesIdle();

  return { ...rendered, waitForQueriesIdle };
}

const likes = () => countStat('Likes');

const waitForLiked = () =>
  waitFor(() => expect(likes()).toHaveAttribute('aria-pressed', 'true'));

describe('component: ListSocialStats', () => {
  it('should show the likes, grouped, under the outline thumb-up glyph', async () => {
    await renderStats({ counts: LIST_SOCIAL_COUNTS });

    expect(likes()).toHaveTextContent(/^4,161 Likes$/);
    expect(glyphClasses(likes())).toEqual(OUTLINE_THUMB);
  });

  it('should show a like count of 0', async () => {
    await renderStats({ counts: { ...LIST_SOCIAL_COUNTS, likeCount: 0 } });

    expect(likes()).toHaveTextContent(/^0 Likes$/);
  });

  it('should show the comments after the likes, under the filled message glyph', async () => {
    const { container } = await renderStats({ counts: LIST_SOCIAL_COUNTS });

    expect(countStatTexts(container))
      .toEqual(['4,161 Likes', '2 Comments']);
    expect(glyphClasses(countStat('Comments'))).toEqual([
      expect.stringContaining('tabler-icon-message-circle-filled'),
    ]);
  });

  it('should show the likes but no comments when the list does not allow them', async () => {
    await renderStats({
      counts: { ...LIST_SOCIAL_COUNTS, allowComments: false },
    });

    expect(likes()).toBeInTheDocument();
    expect(queryCountStat('Comments')).toBeNull();
  });

  it('should show the likes but no comments when the list has none', async () => {
    await renderStats({ counts: { ...LIST_SOCIAL_COUNTS, commentCount: 0 } });

    expect(likes()).toBeInTheDocument();
    expect(queryCountStat('Comments')).toBeNull();
  });

  it('should draw both glyphs large', async () => {
    await renderStats({ counts: LIST_SOCIAL_COUNTS });

    expect(
      ['Likes', 'Comments'].map((label) =>
        countStat(label).getAttribute('data-size')
      ),
    ).toEqual(['lg', 'lg']);
  });

  it('should show both labels where the caller asks', async () => {
    await renderStats({ counts: LIST_SOCIAL_COUNTS, labelShown: 'tablet' });

    expect(
      ['Likes', 'Comments'].map((label) =>
        countStat(label).getAttribute('data-label')
      ),
    ).toEqual(['tablet', 'tablet']);
  });

  it('should hide both labels by default', async () => {
    await renderStats({ counts: LIST_SOCIAL_COUNTS });

    expect(
      ['Likes', 'Comments'].map((label) =>
        countStat(label).hasAttribute('data-label')
      ),
    ).toEqual([false, false]);
  });

  it('should leave the comments a plain stat', async () => {
    await renderStats({ counts: LIST_SOCIAL_COUNTS });

    expect(screen.getAllByRole('button')).toEqual([likes()]);
  });

  describe('the like toggle', () => {
    it('should be a button named by the likes, not pressed, on a List the viewer does not like', async () => {
      await renderStats({ counts: LIST_SOCIAL_COUNTS });

      const toggle = screen.getByRole('button', { name: '4,161 Likes' });
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
      expect(toggle).toHaveAttribute('aria-busy', 'false');
    });

    it("should be pressed, the likes under a filled thumb-up and the comments' glyph kept, on a List the viewer likes", async () => {
      await renderStats({ counts: LIKED_COUNTS });

      await waitForLiked();
      expect(
        ['Likes', 'Comments'].map((label) => glyphClasses(countStat(label))),
      ).toEqual([
        FILLED_THUMB,
        [expect.stringContaining('tabler-icon-message-circle-filled')],
      ]);
    });

    it('should show the outline thumb, offer the like and send nothing on a click while the liked Lists read is not known', async () => {
      stubClientRects();
      const known = holdRequest({ method: 'get', url: LIKED_LISTS_URL });
      const writes = recordWrites();
      renderComponent(ListSocialStats, { props: { counts: LIKED_COUNTS } });
      await known.requested;

      await userEvent.click(likes());

      expect(likes()).toHaveAttribute('aria-disabled', 'true');
      expect(likes()).toHaveAttribute('aria-pressed', 'false');
      expect(likes()).toHaveTextContent(/^4,161 Likes$/);
      expect(glyphClasses(likes())).toEqual(OUTLINE_THUMB);
      expect(await hoverTooltipLines(likes())).toEqual(['Like list']);
      known.release();
      await waitForLiked();
      expect(likes()).toHaveAttribute('aria-disabled', 'false');
      await waitNegativeClaim();
      expect(writes).toEqual([]);
    });

    it('should take a click while the liked Lists read has failed, refetching that read and sending no write', async () => {
      failOnce(LIKED_LISTS_URL);
      const writes = recordWrites();
      const { waitForQueriesIdle } = await renderStats({
        counts: LIST_SOCIAL_COUNTS,
      });

      expect(likes()).toHaveAttribute('aria-disabled', 'false');
      const requests = await captureRequests(async () => {
        await userEvent.click(likes());
        await waitForQueriesIdle();
      }, { pathIncludes: '/likes/lists' });

      expect(requests).toEqual(['GET /users/me/likes/lists']);
      await waitNegativeClaim();
      expect(writes).toEqual([]);
    });

    it('should be inert while that refetch runs, and like on the next click once it lands', async () => {
      failOnce(LIKED_LISTS_URL);
      const { waitForQueriesIdle } = await renderStats({
        counts: LIST_SOCIAL_COUNTS,
      });
      const refetch = holdRequest({ method: 'get', url: LIKED_LISTS_URL });
      const writes = recordWrites();

      await userEvent.click(likes());
      await refetch.requested;
      const whileRefetching = likes().getAttribute('aria-disabled');
      refetch.release();
      await waitForQueriesIdle();
      await userEvent.click(likes());

      expect(whileRefetching).toBe('true');
      await waitFor(() =>
        expect(writes).toEqual([`POST /lists/${LIST_SOCIAL_COUNTS.id}/like`])
      );
    });

    it('should offer the like in its tooltip on a List the viewer does not like', async () => {
      stubClientRects();
      await renderStats({ counts: LIST_SOCIAL_COUNTS });

      expect(await hoverTooltipLines(likes())).toEqual(['Like list']);
    });

    it('should offer the unlike in its tooltip on a List the viewer likes', async () => {
      stubClientRects();
      await renderStats({ counts: LIKED_COUNTS });
      await waitForLiked();

      expect(await hoverTooltipLines(likes())).toEqual(['Unlike list']);
    });

    it('should like the List on a press, with one more like under a filled thumb-up', async () => {
      const { waitForQueriesIdle } = await renderStats({
        counts: LIST_SOCIAL_COUNTS,
      });
      serveLikedLists({ added: LIST_SOCIAL_COUNTS.id });
      const writes = recordWrites();

      await userEvent.click(likes());
      await waitFor(() => expect(writes).toHaveLength(1));
      await waitForQueriesIdle();

      expect(writes).toEqual([`POST /lists/${LIST_SOCIAL_COUNTS.id}/like`]);
      expect(likes()).toHaveAttribute('aria-pressed', 'true');
      expect(likes()).toHaveTextContent(/^4,162 Likes$/);
      expect(glyphClasses(likes())).toEqual(FILLED_THUMB);
    });

    it('should unlike a liked List on a press, with one less like under the outline thumb-up', async () => {
      const { waitForQueriesIdle } = await renderStats({
        counts: LIKED_COUNTS,
      });
      await waitForLiked();
      serveLikedLists({ removed: LIKED_COUNTS.id });
      const writes = recordWrites();

      await userEvent.click(likes());
      await waitFor(() => expect(writes).toHaveLength(1));
      await waitForQueriesIdle();

      expect(writes).toEqual([`DELETE /lists/${LIKED_COUNTS.id}/like`]);
      expect(likes()).toHaveAttribute('aria-pressed', 'false');
      expect(likes()).toHaveTextContent(/^4,160 Likes$/);
      expect(glyphClasses(likes())).toEqual(OUTLINE_THUMB);
    });

    it('should read as busy, a spinner in place of the thumb-up, while the like runs', async () => {
      await renderStats({ counts: LIST_SOCIAL_COUNTS });
      const write = holdRequest({ method: 'post', url: LIST_LIKE_URL });

      await userEvent.click(likes());
      await write.requested;

      expect(likes()).toHaveAttribute('aria-busy', 'true');
      expect(likes()).toHaveTextContent(/^4,162 Likes$/);
      expect(pendingSpinnerOf(likes())).not.toBeNull();
      expect(likes().querySelectorAll('svg')).toHaveLength(1);

      write.release();

      await waitFor(() =>
        expect(likes()).toHaveAttribute('aria-busy', 'false')
      );
      expect(pendingSpinnerOf(likes())).toBeNull();
    });

    it('should show the count its read moves to', async () => {
      const { rerender } = await renderStats({ counts: LIST_SOCIAL_COUNTS });

      await rerender({ counts: { ...LIST_SOCIAL_COUNTS, likeCount: 4170 } });

      expect(likes()).toHaveTextContent(/^4,170 Likes$/);
    });
  });
});

import { countButtons } from '#test/beds/buttons/countButtons.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { useWaitForQueriesIdle } from '#test/beds/query/useWaitForQueriesIdle.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { requestsLanded } from '#test/beds/request/fetchWatch.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { serveLikedLists } from '#test/beds/request/serveLikedLists.ts';
import { countStat } from '#test/beds/stats/countStat.ts';
import { countStatTexts } from '#test/beds/stats/countStatTexts.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { LIST_LIKE_URL } from '#mocks/data/lists/LIST_LIKE_URL.ts';
import { LIST_SOCIAL_COUNTS } from '#mocks/data/lists/LIST_SOCIAL_COUNTS.ts';
import { LIKED_MEDIA_LIST } from '#mocks/data/lists/LIKED_MEDIA_LIST.ts';
import { LIKED_LISTS_URL } from '#mocks/data/users/LIKED_LISTS_URL.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ListSocialStats from './ListSocialStats.svelte';
import type { ListSocialStatsProps } from './ListSocialStatsProps.ts';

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

const LOOKS = [
  {
    look: 'the stat of a toolbar',
    variant: undefined,
    likeCount: 4161,
    names: {
      shown: '4,161 Likes',
      liked: '4,162 Likes',
      unliked: '4,160 Likes',
      moved: '4,170 Likes',
    },
    details: [],
  },
  // A box rounds the likes from 1,000 up, where a step of one would not show.
  {
    look: 'the box of a list row',
    variant: 'row',
    likeCount: 801,
    names: { shown: '801 Likes', liked: '802 Likes', unliked: '800 Likes', moved: '810 Likes' },
    details: ['801 Likes'],
  },
] as const;

const likes = () => screen.getByRole('button', { name: /Likes$/ });

const waitForLiked = () => waitFor(() => expect(likes()).toHaveAttribute('aria-pressed', 'true'));

describe('component: ListSocialStats', () => {
  describe('in a toolbar', () => {
    it('should show the likes alone, grouped', async () => {
      const { container } = await renderStats({ counts: LIST_SOCIAL_COUNTS });

      expect(countStatTexts(container)).toEqual(['4,161 Likes']);
      expect(countButtons(container)).toEqual([]);
    });

    it('should show a like count of 0', async () => {
      await renderStats({ counts: { ...LIST_SOCIAL_COUNTS, likeCount: 0 } });

      expect(countStat('Likes')).toHaveTextContent(/^0 Likes$/);
    });

    it('should draw the glyph large', async () => {
      await renderStats({ counts: LIST_SOCIAL_COUNTS });

      expect(countStat('Likes')).toHaveAttribute('data-size', 'lg');
    });
  });

  describe('on a list row', () => {
    it('should show the likes alone, short, in a box named with its word', async () => {
      const { container } = await renderStats({ counts: LIST_SOCIAL_COUNTS, variant: 'row' });

      expect(countButtons(container)).toEqual([likes()]);
      expect(likes()).toHaveTextContent(/^4\.2K Likes$/);
      expect(likes()).toHaveAccessibleName('4.2K Likes');
      expect(countStatTexts(container)).toEqual([]);
    });

    it('should show a like count of 0', async () => {
      await renderStats({ counts: { ...LIST_SOCIAL_COUNTS, likeCount: 0 }, variant: 'row' });

      expect(likes()).toHaveTextContent(/^0 Likes$/);
    });

    it('should give the full number under what a press does in its tooltip', async () => {
      stubClientRects();
      await renderStats({ counts: LIST_SOCIAL_COUNTS, variant: 'row' });

      expect(await hoverTooltipLines(likes())).toEqual(['Like list', '4,161 Likes']);
    });

    it('should show its word beside the figure', async () => {
      await renderStats({ counts: LIST_SOCIAL_COUNTS, variant: 'row' });

      expect(likes()).toHaveClass('has-word');
    });
  });

  describe.each(LOOKS)('the like toggle, as $look', ({ variant, likeCount, names, details }) => {
    const COUNTS = { ...LIST_SOCIAL_COUNTS, likeCount };
    const LIKED_COUNTS = { ...COUNTS, id: LIKED_MEDIA_LIST.id };

    it('should be the only button, named by the likes under the outline thumb-up, not pressed, on a List the viewer does not like', async () => {
      await renderStats({ counts: COUNTS, variant });

      const toggle = screen.getByRole('button', { name: names.shown });
      expect(glyphClasses(toggle)).toEqual(OUTLINE_THUMB);
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
      expect(toggle).toHaveAttribute('aria-busy', 'false');
      expect(screen.getAllByRole('button')).toEqual([likes()]);
    });

    it('should be pressed, the likes under a filled thumb-up, on a List the viewer likes', async () => {
      await renderStats({ counts: LIKED_COUNTS, variant });

      await waitForLiked();
      expect(glyphClasses(likes())).toEqual(FILLED_THUMB);
    });

    it('should show the outline thumb, offer the like and send nothing on a click while the liked Lists read is not known', async () => {
      stubClientRects();
      const known = holdRequest({ method: 'get', url: LIKED_LISTS_URL });
      const writes = recordWrites();
      renderComponent(ListSocialStats, { props: { counts: LIKED_COUNTS, variant } });
      await known.requested;

      await userEvent.click(likes());

      expect(likes()).toHaveAttribute('aria-disabled', 'true');
      expect(likes()).toHaveAttribute('aria-pressed', 'false');
      expect(likes()).toHaveAccessibleName(names.shown);
      expect(glyphClasses(likes())).toEqual(OUTLINE_THUMB);
      expect(await hoverTooltipLines(likes())).toEqual(['Like list', ...details]);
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
        counts: COUNTS,
        variant,
      });

      expect(likes()).toHaveAttribute('aria-disabled', 'false');
      const requests = await captureRequests(
        async () => {
          await userEvent.click(likes());
          await waitForQueriesIdle();
        },
        { pathIncludes: '/likes/lists' },
      );

      expect(requests).toEqual(['GET /users/me/likes/lists']);
      await waitNegativeClaim();
      expect(writes).toEqual([]);
    });

    it('should be inert while that refetch runs, and like on the next click once it lands', async () => {
      failOnce(LIKED_LISTS_URL);
      const { waitForQueriesIdle } = await renderStats({
        counts: COUNTS,
        variant,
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
      await waitFor(() => expect(writes).toEqual([`POST /lists/${COUNTS.id}/like`]));
    });

    it('should offer the like in its tooltip on a List the viewer does not like', async () => {
      stubClientRects();
      await renderStats({ counts: COUNTS, variant });

      expect(await hoverTooltipLines(likes())).toEqual(['Like list', ...details]);
    });

    it('should offer the unlike in its tooltip on a List the viewer likes', async () => {
      stubClientRects();
      await renderStats({ counts: LIKED_COUNTS, variant });
      await waitForLiked();

      expect(await hoverTooltipLines(likes())).toEqual(['Unlike list', ...details]);
    });

    it('should like the List on a press, with one more like under a filled thumb-up', async () => {
      await renderStats({ counts: COUNTS, variant });
      serveLikedLists({ added: COUNTS.id });
      const writes = recordWrites();

      await userEvent.click(likes());
      await requestsLanded();

      expect(writes).toEqual([`POST /lists/${COUNTS.id}/like`]);
      expect(likes()).toHaveAttribute('aria-pressed', 'true');
      expect(likes()).toHaveAccessibleName(names.liked);
      expect(glyphClasses(likes())).toEqual(FILLED_THUMB);
    });

    it('should unlike a liked List on a press, with one less like under the outline thumb-up', async () => {
      await renderStats({ counts: LIKED_COUNTS, variant });
      await waitForLiked();
      serveLikedLists({ removed: LIKED_COUNTS.id });
      const writes = recordWrites();

      await userEvent.click(likes());
      await requestsLanded();

      expect(writes).toEqual([`DELETE /lists/${LIKED_COUNTS.id}/like`]);
      expect(likes()).toHaveAttribute('aria-pressed', 'false');
      expect(likes()).toHaveAccessibleName(names.unliked);
      expect(glyphClasses(likes())).toEqual(OUTLINE_THUMB);
    });

    it('should read as busy, a spinner in place of the thumb-up, while the like runs', async () => {
      await renderStats({ counts: COUNTS, variant });
      const write = holdRequest({ method: 'post', url: LIST_LIKE_URL });

      await userEvent.click(likes());
      await write.requested;

      expect(likes()).toHaveAttribute('aria-busy', 'true');
      expect(likes()).toHaveAccessibleName(names.liked);
      expect(pendingSpinnerOf(likes())).not.toBeNull();
      expect(likes().querySelectorAll('svg')).toHaveLength(1);

      write.release();

      await waitFor(() => expect(likes()).toHaveAttribute('aria-busy', 'false'));
      expect(pendingSpinnerOf(likes())).toBeNull();
    });

    it('should show the count its read moves to', async () => {
      const { rerender } = await renderStats({ counts: COUNTS, variant });

      await rerender({ counts: { ...COUNTS, likeCount: likeCount + 9 }, variant });

      expect(likes()).toHaveAccessibleName(names.moved);
    });
  });
});

<script lang="ts">
  import Tag from '#lib/components/badges/Tag.svelte';
  import TagPair from '#lib/components/badges/TagPair.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import { isProgressComplete } from '#lib/utils/media/isProgressComplete.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import IconCircleCheckFilled from '@tabler/icons-svelte/icons/circle-check-filled';
  import IconEyeOff from '@tabler/icons-svelte/icons/eye-off';
  import IconHeartFilled from '@tabler/icons-svelte/icons/heart-filled';
  import IconMessageCircleFilled from '@tabler/icons-svelte/icons/message-circle-filled';
  import IconPencil from '@tabler/icons-svelte/icons/pencil';
  import { toWatchedStat } from '#lib/features/comments/_internal/toWatchedStat.ts';
  import { toCommentAuthorName } from '#lib/features/comments/toCommentAuthorName.ts';
  import type { CommentTagsProps } from './CommentTagsProps.ts';

  const { comment, airedEpisodes, isOp, isMarked }: CommentTagsProps = $props();

  const stats = $derived(comment.user.stats);
  const watched = $derived(toWatchedStat({ stats, airedEpisodes }));
  const watchedText = $derived(watched && `${watched.figure} ${watched.word}`);
  const isAllWatched = $derived(
    watched?.episodes !== undefined && isProgressComplete(watched.episodes),
  );
  const isPaired = $derived(watched !== undefined || stats.rating != null);
  const hasTags = $derived(isPaired || isOp || comment.isReview || isMarked);

  const plays = $derived(countText.of({ count: stats.playCount, unit: 'plays' }));
  const episodes = $derived(
    watched?.episodes && {
      completed: toGroupedNumber(watched.episodes.completed),
      aired: toGroupedNumber(watched.episodes.total),
      unit: countText.word({ count: watched.episodes.total, unit: 'episodes' }),
    },
  );
</script>

{#snippet watchedLines()}
  {#if episodes}
    <p>{m.text_comment_episodes_fraction(episodes)}</p>
    <p>{plays}</p>
  {/if}
{/snippet}

{#if hasTags}
  <div class="trakt-comment-tags">
    {#if isOp}
      <Tag color="op" icon={IconMessageCircleFilled}>{m.text_comment_op()}</Tag>
    {/if}
    {#if comment.isReview}
      <Tag color="neutral" icon={IconPencil}>{m.text_comment_tag_review()}</Tag>
    {/if}
    {#if isPaired}
      <TagPair {@attach hint(() => (episodes ? { content: watchedLines } : undefined))}>
        {#if watched}
          <Tag
            color={isAllWatched ? 'completed' : 'watched'}
            icon={isAllWatched ? IconCircleCheckFilled : IconCheck}
          >
            {watchedText}{#if episodes}
              <span class="tag-hidden-words">
                , {m.text_comment_episodes_of(episodes)}, {plays}
              </span>
            {/if}
          </Tag>
        {/if}
        {#if stats.rating != null}
          <Tag color="rating" icon={IconHeartFilled}>
            <span class="tag-hidden-words">
              {m.label_comment_rating({
                name: toCommentAuthorName(comment.user),
                rating: stats.rating,
              })}
            </span>
            <span aria-hidden="true">{stats.rating}</span>
          </Tag>
        {/if}
      </TagPair>
    {/if}
    {#if isMarked}
      <Tag color="spoilers" icon={IconEyeOff}>{m.text_spoiler()}</Tag>
    {/if}
  </div>
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // The caller sets the gap above with `--comment-tags-offset`.
  .trakt-comment-tags {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    gap: var(--gap-s);
    // Holds the hidden words, which sit out of flow.
    position: relative;
    max-width: 100%;
    margin-block-start: var(--comment-tags-offset, var(--ni-0));

    .tag-hidden-words {
      @include visually-hidden;
    }
  }
</style>

<script lang="ts">
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '#lib/components/feedback/SectionState.svelte';
  import type {
    NeverEmptyStatus,
    SectionStatus,
  } from '#lib/components/feedback/SectionStatus.ts';
  import SeeMoreLink from '#lib/components/headers/SeeMoreLink.svelte';
  import ChoiceMenu from '#lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '#lib/components/menus/toChoices.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import ListReader from '#lib/features/query/ListReader.svelte';
  import type { CommentLanguage } from '#lib/requests/models/CommentLanguage.ts';
  import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
  import { createFocusRetention } from '#lib/utils/focus/createFocusRetention.ts';
  import { COMMENT_LANGUAGE_CHOICES } from '../COMMENT_LANGUAGE_CHOICES.ts';
  import { createCommentForms } from '../commentForms.ts';
  import { DEFAULT_COMMENT_LANGUAGE } from '../DEFAULT_COMMENT_LANGUAGE.ts';
  import { useCommentFacts } from '../stores/useCommentFacts.ts';
  import { useCommentLanguage } from '../stores/useCommentLanguage.ts';
  import { useComments } from '../stores/useComments.ts';
  import { type CommentsFilter, useCommentsFilter } from '../stores/useCommentsFilter.ts';
  import { type ShownComments, withCommentFacts } from '../withCommentFacts.ts';
  import AddComment from './AddComment.svelte';
  import CommentCards from './CommentCards.svelte';
  import type { CommentsBlockProps } from './CommentsBlockProps.ts';
  import NewCommentForm from './NewCommentForm.svelte';

  type Comments = ReadonlyArray<MediaComment>;

  const BLOCK_CARDS = 3;
  const DEFAULT_FILTER: CommentsFilter = 'likes';

  const FILTERS = toChoices<CommentsFilter>(['likes', 'newest'], {
    likes: m.text_comments_filter_popular,
    newest: m.text_comments_tab_recent,
  });

  const { status, target, media, progress, allComments }: CommentsBlockProps =
    $props();

  const { whenFree } = createCommentForms();
  const { filter, select: selectFilter } = useCommentsFilter();
  // One store, since each keeps a pick of its own.
  const { language, select: selectLanguage } = useCommentLanguage();
  const facts = useCommentFacts({
    title: () => target,
    media: () => media,
    progress: () => progress,
  });

  // One tree with and without comments, so a change of the count keeps the form and the focus.
  const block: NeverEmptyStatus<number> = $derived(
    status.kind === 'empty' ? { kind: 'ready', data: 0 } : status,
  );

  // The block's own state until it is ready, then the comments'.
  const toCardsStatus = (comments: SectionStatus<Comments> = LOADING_STATUS) =>
    block.kind === 'ready' ? withCommentFacts(comments, $facts) : block;

  let addComment: HTMLElement | undefined = $state();

  // The menus leave with the count, and the focus of one with them.
  const retention = createFocusRetention();
  $effect(() => {
    void status;
    retention.settle(addComment);
  });
</script>

{#snippet section(cardsStatus: SectionStatus<ShownComments<Comments>>)}
  {#snippet tools()}
    {#if allComments}
      <SeeMoreLink {...allComments} />
    {/if}
  {/snippet}
  <!-- Comments that load after the block spin in its header, so the menus stay put. -->
  <SectionState
    header={{
      title: m.text_comments_title(),
      tools,
      loading: cardsStatus.kind === 'loading',
    }}
    status={block}
  >
    {#snippet children(count, titleId)}
      <div class="comments-tools">
        {#if count > 0}
          <div class="comments-menus" {@attach retention.track}>
            <ChoiceMenu
              label={m.label_comments_filter()}
              prefix={m.button_label_comments_filter()}
              value={$filter}
              choices={FILTERS}
              onChange={(next: CommentsFilter) => whenFree(() => selectFilter(next))}
              changed={$filter !== DEFAULT_FILTER}
            />
            <ChoiceMenu
              label={m.label_comments_language()}
              prefix={m.button_label_comments_language()}
              value={$language}
              choices={COMMENT_LANGUAGE_CHOICES}
              onChange={(next: CommentLanguage) => whenFree(() => selectLanguage(next))}
              changed={$language !== DEFAULT_COMMENT_LANGUAGE}
            />
          </div>
        {/if}
        <AddComment facts={$facts} bind:element={addComment} />
      </div>
      <NewCommentForm title={target} mediaId={media.id} siblings={cardsStatus} />
      <CommentCards
        status={cardsStatus}
        language={count > 0 ? $language : 'all'}
        describedBy={titleId}
        fallback={() => addComment}
      />
    {/snippet}
  </SectionState>
{/snippet}

<div class="trakt-comments-block">
  <!-- One tree for every pick, so a menu keeps the focus through its own. -->
  <ListReader
    values={block.kind === 'ready'
    ? { sort: $filter, language: $language }
    : undefined}
    read={(values) =>
      useComments({
        target,
        ...values,
        max: BLOCK_CARDS,
        hasNone: () => status.kind === 'empty',
      })}
  >
    {#snippet children(comments)}
      {@render section(toCardsStatus(comments))}
    {/snippet}
  </ListReader>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-comments-block {
    // The phone's padding below would keep the box's end margin from merging with the next heading's.
    --section-state-margin-end: var(--ni-0);

    @include for-mobile {
      padding-block-end: var(--ni-20);
    }

    .comments-tools,
    .comments-menus {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ni-15);

      @include for-mobile {
        gap: var(--ni-8);
      }
    }

    .comments-tools {
      margin-block-start: var(--ni-10);

      // Add comment takes a line of its own under the menus.
      @include for-mobile {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  }
</style>

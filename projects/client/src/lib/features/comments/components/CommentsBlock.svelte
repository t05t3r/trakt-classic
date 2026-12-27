<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import SeeMoreLink from '$lib/components/headers/SeeMoreLink.svelte';
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
  import { createFocusRetention } from '$lib/utils/focus/createFocusRetention.ts';
  import { COMMENT_LANGUAGE_CHOICES } from '../COMMENT_LANGUAGE_CHOICES.ts';
  import { DEFAULT_COMMENT_LANGUAGE } from '../DEFAULT_COMMENT_LANGUAGE.ts';
  import { useCommentFacts } from '../stores/useCommentFacts.ts';
  import { useCommentLanguage } from '../stores/useCommentLanguage.ts';
  import { useComments } from '../stores/useComments.ts';
  import { type CommentsFilter, useCommentsFilter } from '../stores/useCommentsFilter.ts';
  import { type ShownComments, withCommentFacts } from '../withCommentFacts.ts';
  import CommentCards from './CommentCards.svelte';
  import type { CommentsBlockProps } from './CommentsBlockProps.ts';

  type Comments = ReadonlyArray<MediaComment>;

  const BLOCK_CARDS = 3;
  const DEFAULT_FILTER: CommentsFilter = 'likes';

  const FILTERS = toChoices<CommentsFilter>(['likes', 'newest'], {
    likes: m.text_comments_filter_popular,
    newest: m.text_comments_tab_recent,
  });

  const { status, target, media, progress, allComments }: CommentsBlockProps =
    $props();

  const { filter, select: selectFilter } = useCommentsFilter();
  // One store, since each keeps a pick of its own.
  const { language, select: selectLanguage } = useCommentLanguage();
  const facts = useCommentFacts({
    title: () => target,
    media: () => media,
    progress: () => progress,
  });

  // The block's own state until it is ready, then the comments'.
  const toCardsStatus = (comments: SectionStatus<Comments> = LOADING_STATUS) =>
    status.kind === 'ready' ? withCommentFacts(comments, $facts) : status;

  let root: HTMLElement | undefined = $state();

  // The cards' box holds the focus of the last deleted card, and leaves with the count.
  const retention = createFocusRetention();
  $effect(() => {
    void status;
    retention.settle(root);
  });
</script>

{#snippet block(cardsStatus: SectionStatus<ShownComments<Comments>>)}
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
    {status}
    emptyText={m.text_comments_empty()}
  >
    {#snippet children(_, titleId)}
      <div class="comments-menus">
        <ChoiceMenu
          label={m.label_comments_filter()}
          prefix={m.button_label_comments_filter()}
          value={$filter}
          choices={FILTERS}
          onChange={selectFilter}
          changed={$filter !== DEFAULT_FILTER}
        />
        <ChoiceMenu
          label={m.label_comments_language()}
          prefix={m.button_label_comments_language()}
          value={$language}
          choices={COMMENT_LANGUAGE_CHOICES}
          onChange={selectLanguage}
          changed={$language !== DEFAULT_COMMENT_LANGUAGE}
        />
      </div>
      <CommentCards
        status={cardsStatus}
        language={$language}
        describedBy={titleId}
        max={BLOCK_CARDS}
      />
    {/snippet}
  </SectionState>
{/snippet}

<div class="trakt-comments-block" bind:this={root} {@attach retention.track}>
  <!-- One tree for every pick, so a menu keeps the focus through its own. -->
  <ListReader
    values={status.kind === 'ready'
    ? { sort: $filter, language: $language }
    : undefined}
    read={(values) => useComments({ target, ...values })}
  >
    {#snippet children(comments)}
      {@render block(toCardsStatus(comments))}
    {/snippet}
  </ListReader>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-comments-block {
    @include fallback-focus-target;

    // The phone's padding below would keep the box's end margin from merging with the next heading's.
    --section-state-margin-end: var(--ni-0);

    @include for-mobile {
      padding-block-end: var(--ni-20);
    }

    .comments-menus {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ni-15);
      margin-block-start: var(--ni-10);

      @include for-mobile {
        gap: var(--ni-8);
      }
    }
  }
</style>

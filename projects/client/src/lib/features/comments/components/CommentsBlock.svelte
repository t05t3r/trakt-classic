<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import { CommentLanguageSchema } from '$lib/requests/models/CommentLanguage.ts';
  import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { DEFAULT_COMMENT_LANGUAGE } from '../DEFAULT_COMMENT_LANGUAGE.ts';
  import { type CommentFacts, useCommentFacts } from '../stores/useCommentFacts.ts';
  import { useCommentLanguage } from '../stores/useCommentLanguage.ts';
  import { useComments } from '../stores/useComments.ts';
  import { type CommentsFilter, useCommentsFilter } from '../stores/useCommentsFilter.ts';
  import { toCommentLanguageLabel } from '../toCommentLanguageLabel.ts';
  import CommentThread from './_internal/CommentThread.svelte';
  import type { CommentsBlockProps } from './CommentsBlockProps.ts';
  import CommentsEmpty from './CommentsEmpty.svelte';

  type Comments = ReadonlyArray<MediaComment>;
  type ShownCards = { comments: Comments; facts: CommentFacts };

  const BLOCK_CARDS = 3;
  const DEFAULT_FILTER: CommentsFilter = 'likes';

  const FILTERS = toChoices<CommentsFilter>(['likes', 'newest'], {
    likes: m.text_comments_filter_popular,
    newest: m.text_comments_tab_recent,
  });
  const LANGUAGES = CommentLanguageSchema.options.map((value) => ({
    value,
    label: toCommentLanguageLabel(value),
  }));

  const { status, target, media, progress }: CommentsBlockProps = $props();

  const { filter, select: selectFilter } = useCommentsFilter();
  // One store, since each keeps a pick of its own.
  const { language, select: selectLanguage } = useCommentLanguage();
  const facts = useCommentFacts({
    // Keyed by its Target at the caller, so its facts serve the block's whole life.
    // svelte-ignore state_referenced_locally
    target: media,
    media: fromRune(() => media),
    progress: fromRune(() => progress),
  });

  let cards: HTMLElement | undefined = $state();

  // The block's own state until it is ready, then the comments'. The cards wait
  // for the setting, so a hidden spoiler never shows before it blurs.
  function toCardsStatus(
    comments: SectionStatus<Comments> = LOADING_STATUS,
  ): SectionStatus<ShownCards> {
    if (status.kind !== 'ready') return status;
    if (comments.kind !== 'ready') return comments;
    if ($facts === undefined) return LOADING_STATUS;

    return {
      kind: 'ready',
      data: { comments: comments.data.slice(0, BLOCK_CARDS), facts: $facts },
    };
  }
</script>

{#snippet block(cardsStatus: SectionStatus<ShownCards>)}
  <!-- Comments that load after the block spin in its header, so the menus stay put. -->
  <SectionState
    header={{
      title: m.text_comments_title(),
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
          choices={LANGUAGES}
          onChange={selectLanguage}
          changed={$language !== DEFAULT_COMMENT_LANGUAGE}
        />
      </div>
      <div class="comments-cards" bind:this={cards}>
        <StatusFrame
          status={cardsStatus}
          describedBy={titleId}
          hasSpinner={false}
          fallback={cards}
        >
          {#snippet empty()}
            <CommentsEmpty language={$language} fallback={cards} />
          {/snippet}
          {#snippet children(shown)}
            <ul class="comment-cells" role="list">
              {#each shown.comments as comment (comment.key)}
                <li class="comment-cell">
                  <CommentThread {comment} facts={shown.facts} />
                </li>
              {/each}
            </ul>
          {/snippet}
        </StatusFrame>
      </div>
    {/snippet}
  </SectionState>
{/snippet}

<div class="trakt-comments-block">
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

    .comments-cards {
      @include fallback-focus-target;

      margin-block-start: var(--ni-20);
    }

    .comment-cells {
      margin: var(--ni-0);
      padding: var(--ni-0);
      list-style: none;
    }

    .comment-cell + .comment-cell {
      margin-block-start: var(--ni-26);
    }
  }
</style>

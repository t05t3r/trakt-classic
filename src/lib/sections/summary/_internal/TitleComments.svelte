<script lang="ts">
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import { toChoices } from '#lib/components/menus/toChoices.ts';
  import { COMMENT_LANGUAGE_CHOICES } from '#lib/features/comments/COMMENT_LANGUAGE_CHOICES.ts';
  import {
    COMMENT_SORT,
    type CommentSortBy,
  } from '#lib/features/comments/COMMENT_SORT.ts';
  import { createCommentForms } from '#lib/features/comments/commentForms.ts';
  import AddComment from '#lib/features/comments/components/AddComment.svelte';
  import CommentCards from '#lib/features/comments/components/CommentCards.svelte';
  import NewCommentForm from '#lib/features/comments/components/NewCommentForm.svelte';
  import { DEFAULT_COMMENT_LANGUAGE } from '#lib/features/comments/DEFAULT_COMMENT_LANGUAGE.ts';
  import { useCommentFacts } from '#lib/features/comments/stores/useCommentFacts.ts';
  import {
    type CommentsReading,
    type CommentsReadValues,
    useCommentsPage,
  } from '#lib/features/comments/stores/useCommentsPage.ts';
  import { withCommentFacts } from '#lib/features/comments/withCommentFacts.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import ListReader from '#lib/features/query/ListReader.svelte';
  import {
    type HeldReading,
    holdShownReading,
  } from '#lib/sections/lists/holdShownReading.ts';
  import ReadingHold from '#lib/sections/lists/ReadingHold.svelte';
  import { toHeldPages } from '#lib/sections/lists/toHeldPages.ts';
  import PanelChoiceMenu from '#lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from '#lib/sections/subnav/PanelSortControls.svelte';
  import SubnavToolbar from '#lib/sections/subnav/SubnavToolbar.svelte';
  import type { CommentLanguage } from '#lib/requests/models/CommentLanguage.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import PagedColumn from './PagedColumn.svelte';
  import type { TitleCommentsProps } from './TitleCommentsProps.ts';

  type Held = HeldReading<CommentsReadValues, CommentsReading>;

  const SORT_LABELS: Readonly<Record<CommentSortBy, () => string>> = {
    popular: m.text_comments_filter_popular,
    replies: m.button_text_sort_replies,
    plays: m.button_text_sort_plays,
    rating: m.button_text_sort_rating,
    added: m.button_text_sort_added_date,
  };

  const SORT_CHOICES = toChoices(
    COMMENT_SORT.sorts.map(({ by }) => by),
    SORT_LABELS,
  );

  const { address, total, progress, info, media, href }: TitleCommentsProps =
    $props();

  const { whenFree } = createCommentForms();
  // Keyed by its title in the frame, so the first one serves the whole life.
  // svelte-ignore state_referenced_locally
  const {
    sort,
    sortFacts,
    language,
    page,
    selectSort,
    reverseSort,
    selectLanguage,
    read,
  } = useCommentsPage(address);
  const facts = useCommentFacts({
    title: () => address,
    media: () => media,
    progress: () => progress,
  });

  const values: CommentsReadValues = $derived({
    sort: $sort,
    language: $language,
    page: $page,
  });

  // Whether the title has none at all or none in the language, the total alone tells.
  const toCardsStatus = (
    comments: CommentsReading['status'] = LOADING_STATUS,
  ) =>
    comments.kind === 'empty' && total.kind === 'loading'
      ? LOADING_STATUS
      : withCommentFacts(comments, $facts);

  let addComment: HTMLElement | undefined = $state();
</script>

{#snippet languageMenu()}
  <PanelChoiceMenu
    label={m.label_comments_language()}
    prefix={m.button_label_comments_language()}
    value={$language}
    choices={COMMENT_LANGUAGE_CHOICES}
    onChange={(next: CommentLanguage) => whenFree(() => selectLanguage(next))}
    changed={$language !== DEFAULT_COMMENT_LANGUAGE}
  />
{/snippet}

{#snippet sortControls()}
  <PanelSortControls
    value={$sort.by}
    choices={SORT_CHOICES}
    onSelect={(by) => whenFree(() => selectSort(by))}
    facts={$sortFacts}
    onReverse={() => whenFree(reverseSort)}
  />
{/snippet}

{#snippet addCommentControl()}
  <AddComment facts={$facts} bind:element={addComment} />
{/snippet}

{#snippet frame(held: Held)}
  {const status = $derived(toCardsStatus(held.section?.status))}
  {const isLoading = $derived(held.pending || status.kind === 'loading')}
  {const hasNone = $derived(status.kind === 'empty' && total.kind === 'empty')}
  {const count = $derived(held.shown.reading?.meta?.itemCount)}
  {#snippet toolbar(escapeScope: HTMLElement | undefined)}
    <!-- With no comments in any language there is nothing to pick. -->
    <SubnavToolbar
      host={{ loading: isLoading, escapeScope }}
      start={hasNone ? undefined : languageMenu}
      pinned={{ control: addCommentControl, foldedSide: 'start' }}
      options={sortControls}
    />
  {/snippet}
  {#snippet content()}
    <div class="trakt-title-comments">
      <NewCommentForm title={address} mediaId={media.id} siblings={status} />
      <PagedColumn
        pages={status.kind === 'ready' ? toHeldPages(held) : undefined}
        busy={isLoading}
      >
        <CommentCards
          {status}
          language={hasNone ? 'all' : $language}
          fallback={() => addComment}
        />
      </PagedColumn>
    </div>
  {/snippet}
  {@render info({
    entry: {
      id: 'comments',
      label: countText.word({ count, unit: 'commentsTitle' }),
      count,
      href: UrlBuilder.titleComments(href),
      isCurrent: true,
    },
    toolbar,
    content,
  })}
{/snippet}

<!-- One tree for every pick, so it keeps the cards, and the menu the focus. -->
<ListReader {values} {read}>
  {#snippet children(reading, key)}
    <ReadingHold
      live={reading}
      {values}
      {key}
      hold={holdShownReading}
    >
      {#snippet children(held: Held)}
        {@render frame(held)}
      {/snippet}
    </ReadingHold>
  {/snippet}
</ListReader>

<style lang="scss">
  .trakt-title-comments {
    // The cards' own gap above counts in the padding under the page links.
    --list-pagination-top-offset: var(--ni-neg-6);
  }
</style>

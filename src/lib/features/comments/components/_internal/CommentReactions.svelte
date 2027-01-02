<script lang="ts">
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import { createFlyoutRetention } from '#lib/components/menus/createFlyoutRetention.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useCommentReaction } from '#lib/features/media-actions/stores/useCommentReaction.ts';
  import type { ReactionType } from '#lib/requests/models/ReactionType.ts';
  import { useMedia } from '#lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import IconMoodPlus from '@tabler/icons-svelte/icons/mood-plus';
  import { toRankedReactions } from '#lib/features/comments/_internal/toRankedReactions.ts';
  import { toReactionLabel } from '#lib/features/comments/_internal/toReactionLabel.ts';
  import type { CommentReactionsProps } from './CommentReactionsProps.ts';
  import ReactionEmoji from './ReactionEmoji.svelte';
  import ReactionGroup from './ReactionGroup.svelte';
  import ReactionPanel from './ReactionPanel.svelte';

  const PHONE_PARTS = 4;

  const { comment, row, isLocked = false }: CommentReactionsProps = $props();

  // The card is keyed by its comment, so the store made here serves its whole life.
  const { reaction, reactions, isReadFailed, isUpdating, react } =
    useCommentReaction({
      // svelte-ignore state_referenced_locally
      id: comment.id,
      counts: fromRune(() => comment.reactions),
    });

  const isPhone = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);

  // After a failed read a press reads the viewer's own again, so it stays open.
  const isInert = $derived(
    isLocked || ($reaction === undefined && !$isReadFailed),
  );

  const ranked = $derived(
    toRankedReactions({
      read: comment.reactions,
      shown: $reactions ?? comment.reactions,
    }),
  );
  const parts = $derived(
    ranked
      .filter(({ count }) => count > 0)
      .slice(0, $isPhone ? PHONE_PARTS : undefined),
  );
  const shownKinds = $derived(parts.map(({ type }) => type).join());

  let pressedPart = $state<ReactionType>();

  // A press while one is pending is refused, so the part of the first stays busy.
  const reactFrom = (kind: ReactionType, part?: ReactionType) => {
    if (!$isUpdating) pressedPart = part;
    return react(kind);
  };

  let reactButton = $state<HTMLElement>();
  const retention = createFlyoutRetention();

  // The pressed part or "more" may have left with the change.
  $effect(() => {
    void shownKinds;
    retention.settle(reactButton);
  });
</script>

<div class="trakt-comment-reactions" {@attach retention.track}>
  <ReactionPanel
    title={m.button_text_react()}
    heading={m.header_add_reaction()}
    hint={m.text_react_hint()}
    {row}
    onpick={(kind) => reactFrom(kind)}
  >
    {#snippet trigger({ props })}
      <BorderedButton
        {...props}
        {@attach (element) => {
          reactButton = element;
        }}
        label={$reaction ? toReactionLabel($reaction) : m.button_text_react()}
        accessibleName={$reaction
          ? m.button_label_your_reaction({
            reaction: toReactionLabel($reaction),
          })
          : undefined}
        look={$reaction ? 'own' : undefined}
        isLabelHiddenOnPhone
        blocked={isInert}
        aria-busy={$isUpdating || undefined}
      >
        {#snippet glyph()}
          {#if $reaction}
            <ReactionEmoji type={$reaction} size="button" />
          {:else}
            <IconMoodPlus />
          {/if}
        {/snippet}
      </BorderedButton>
    {/snippet}

    {#snippet children(pick)}
      <div class="reaction-picks">
        {#each comment.reactions as { type } (type)}
          <button
            type="button"
            class="reaction-pick"
            aria-label={toReactionLabel(type)}
            aria-pressed={type === $reaction}
            onclick={() => pick(type)}
          >
            <ReactionEmoji {type} size="pick" />
          </button>
        {/each}
      </div>
    {/snippet}
  </ReactionPanel>

  {#if parts.length > 0}
    <ReactionGroup
      reactions={ranked}
      {parts}
      own={$reaction}
      {isInert}
      busyPart={$isUpdating ? pressedPart : undefined}
      {row}
      onpress={(kind) => reactFrom(kind, kind)}
      onpick={(kind) => reactFrom(kind)}
    />
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // Its button and its group are parts of the card's action row.
  .trakt-comment-reactions {
    display: contents;
  }

  .reaction-picks {
    display: grid;
    grid-template-columns: repeat(
      7,
      minmax(var(--grid-column-track-min), var(--grid-column-track-max))
    );
    padding: var(--ni-9) var(--ni-8);

    .reaction-pick {
      @include reaction-choice;

      display: grid;
      place-items: center;
      height: var(--ni-42);
    }
  }
</style>

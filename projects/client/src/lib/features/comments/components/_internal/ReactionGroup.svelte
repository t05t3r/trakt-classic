<script lang="ts">
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import { sum } from '$lib/utils/number/sum.ts';
  import IconDots from '@tabler/icons-svelte/icons/dots';
  import { toReactionLabel } from '$lib/features/comments/_internal/toReactionLabel.ts';
  import ReactionEmoji from './ReactionEmoji.svelte';
  import type { ReactionGroupProps } from './ReactionGroupProps.ts';
  import ReactionPanel from './ReactionPanel.svelte';

  const {
    reactions,
    parts,
    own,
    isInert,
    busyPart,
    row,
    onpress,
    onpick,
  }: ReactionGroupProps = $props();

  let group = $state<HTMLElement>();

  const total = $derived(sum(reactions.map(({ count }) => count)));
  const inertProps = $derived(isInert ? INERT_TRIGGER_PROPS : {});

  const nameOf = ({ type, count }: ReactionGroupProps['parts'][number]) => ({
    reaction: toReactionLabel(type),
    count: toGroupedNumber(count),
  });
</script>

<div class="trakt-reaction-group" bind:this={group}>
  {#each parts as part (part.type)}
    <button
      type="button"
      class="reaction-part"
      class:is-inert={isInert}
      aria-label={m.button_label_reaction_count(nameOf(part))}
      aria-pressed={part.type === own}
      aria-busy={part.type === busyPart || undefined}
      onclick={() => onpress(part.type)}
      {...inertProps}
    >
      <ReactionEmoji type={part.type} size="button" />
      <span class="reaction-count">{toGroupedNumber(part.count)}</span>
    </button>
  {/each}

  <ReactionPanel
    title={m.header_reactions()}
    heading={countText.of({ count: total, unit: 'reactions' })}
    hint={m.text_reactions_hint()}
    anchor={group}
    {row}
    {onpick}
  >
    {#snippet trigger({ props })}
      <button
        {...props}
        type="button"
        class="reaction-part reaction-more"
        class:is-inert={isInert}
        aria-label={m.button_label_all_reactions()}
        {...inertProps}
      >
        <IconDots aria-hidden="true" />
      </button>
    {/snippet}

    {#snippet children(pick)}
      <div class="reaction-rows">
        {#each reactions as reaction (reaction.type)}
          <button
            type="button"
            class="reaction-row"
            class:is-none={reaction.count === 0}
            aria-label={reaction.type === own
              ? m.button_label_reaction_count_own(nameOf(reaction))
              : m.button_label_reaction_count(nameOf(reaction))}
            aria-pressed={reaction.type === own}
            onclick={() => pick(reaction.type)}
          >
            <ReactionEmoji type={reaction.type} size="row" />
            <span
              class="reaction-bar"
              style:--reaction-share={`${(reaction.count / total) * 100}%`}
            ></span>
            <span class="reaction-count">{toGroupedNumber(reaction.count)}</span>
          </button>
        {/each}
      </div>
    {/snippet}
  </ReactionPanel>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-reaction-group {
    display: inline-flex;

    .reaction-part {
      @include control-box;
      @include control-fade;
      @include control-font;

      position: relative;
      display: inline-flex;
      gap: var(--ni-5);
      align-items: center;
      height: var(--toolbar-row-height);
      padding-block: var(--ni-0);
      padding-inline: var(--ni-9) var(--ni-8);
      border-radius: var(--ni-0);
      color: var(--color-text-primary);
      cursor: pointer;

      // Two neighbours share one border.
      & + .reaction-part {
        margin-inline-start: var(--ni-neg-1);
      }

      &:first-child {
        border-start-start-radius: var(--border-radius-l);
        border-end-start-radius: var(--border-radius-l);
      }

      &:last-child {
        border-start-end-radius: var(--border-radius-l);
        border-end-end-radius: var(--border-radius-l);
      }

      &:not(.is-inert) {
        @include for-raised {
          @include control-box-raised;
        }
      }

      // Its whole border shows over its neighbours'.
      &:not(.is-inert):is(:hover, [aria-expanded='true']) {
        z-index: var(--layer-base);
      }

      // Its ring shows over a raised neighbour too.
      &:focus-visible {
        z-index: var(--layer-raised);
      }

      @include own-reaction;

      &.is-inert {
        @include blocked-control;
      }
    }

    .reaction-more {
      justify-content: center;
      width: var(--ni-30);
      padding-inline: var(--ni-0);
      color: var(--color-text-help);

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
        stroke-width: var(--icon-stroke-badge);
      }

      &:not(.is-inert) {
        @include for-raised {
          color: var(--color-text-primary);
        }
      }
    }
  }

  .reaction-count {
    @include heavy-heading-font;
  }

  // The panel is portalled, out of the group.
  .reaction-rows {
    padding-block: var(--ni-8);

    .reaction-row {
      @include reaction-choice;

      display: flex;
      gap: var(--ni-12);
      align-items: center;
      width: calc(100% - var(--ni-12));
      height: var(--ni-32);
      margin-inline: var(--ni-6);
      padding-inline: var(--ni-10);
      font-size: var(--font-size-button);
      line-height: var(--line-height-text);

      &.is-none {
        color: var(--color-text-muted);

        :global(.trakt-reaction-emoji) {
          opacity: var(--action-blocked-opacity);
        }
      }
    }

    .reaction-bar {
      flex: 1;
      height: var(--ni-6);
      overflow: hidden;
      border-radius: var(--border-radius-xs);
      background: var(--color-count-fill);

      &::before {
        content: '';
        display: block;
        width: var(--reaction-share);
        height: 100%;
        border-radius: inherit;
        background: var(--color-count);
      }
    }

    .reaction-count {
      min-width: var(--ni-18);
      text-align: end;
    }
  }
</style>

<script lang="ts">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import TickProgressBar from '#lib/components/progress/TickProgressBar.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import type { ActionButtonProps } from './_internal/ActionButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  let {
    color,
    icon: Glyph,
    label,
    underInfo,
    percent,
    selected,
    isUpdating = false,
    isUnknown = false,
    isInert = false,
    blockedReason,
    onclick,
    side,
    root = $bindable(),
  }: ActionButtonProps = $props();

  const blockedState = $derived(
    toBlockedState({ label, blocked: blockedReason }),
  );
  const isBlocked = $derived(blockedState.isBlocked);
  const isNotKnown = $derived(selected === undefined || isUnknown);
  const isIgnoringClicks = $derived(isNotKnown || isInert || isBlocked);
  // A spinner or a reason already shows why the button ignores clicks.
  const isShownInert = $derived(isNotKnown && !isUpdating && !isBlocked);

  const handleClick = () => {
    if (isIgnoringClicks) return;

    onclick();
  };
</script>

<div
  bind:this={root}
  class={[
    'trakt-action-button',
    {
      'is-selected': selected === true,
      'is-blocked': isBlocked,
      'is-inert': isShownInert,
    },
  ]}
  data-color={color}
>
  <button
    type="button"
    class="action-button-main"
    aria-busy={isUpdating}
    aria-disabled={isIgnoringClicks}
    aria-label={blockedState.name}
    onclick={handleClick}
    {@attach hint(() => blockedState.hint)}
  >
    <span class="action-button-glyph" aria-hidden="true">
      {#if isUpdating}
        <PendingSpinner />
      {:else}
        <Glyph class="action-button-icon" />
      {/if}
    </span>
    <span class={['action-button-text', { 'has-under-info': underInfo }]}>
      <span class="action-button-label">{label}</span>
      {#if underInfo}
        <span class="action-button-under-info">{underInfo}</span>
      {/if}
    </span>
  </button>
  {#if side}
    <div class="action-button-side">
      {@render side()}
    </div>
  {/if}
  {#if percent !== undefined}
    <div class="action-button-bar" aria-hidden="true">
      <TickProgressBar value={percent} total={100} size="sm" {label} />
    </div>
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-action-button {
    --action-button-color: var(--color-action-watch);
    --action-button-darken: var(--color-action-watch-darken);
    --action-side-background: var(--color-surface-sunken);
    --action-side-color: var(--color-text-help);

    position: relative;
    display: flex;
    min-height: var(--action-button-height);
    border: var(--border-thickness-xxs) solid var(--action-button-color);
    border-radius: var(--border-radius-l);
    background: var(--color-surface-raised);
    color: var(--action-button-color);
    transition:
      background var(--transition-default),
      color var(--transition-default);

    &[data-color='list'] {
      --action-button-color: var(--color-action-list);
      --action-button-darken: var(--color-action-list-darken);
    }

    &[data-color='favorite'] {
      --action-button-color: var(--color-action-favorite);
      --action-button-darken: var(--color-action-favorite-darken);
    }

    &.is-selected {
      --action-side-background: var(--color-action-side-background-active);
      --action-side-color: var(--color-text-primary);

      background: var(--action-button-color);
      color: var(--color-text-primary);
    }

    &.is-blocked,
    &.is-inert {
      // The side icons keep their own cursor, so only the main button takes the blocked one.
      @include blocked-control(':has(:global(:focus-visible))', $cursor: null);
    }

    @include for-mouse {
      &:not(.is-blocked):not(.is-inert):hover {
        --action-side-background: var(
          --color-action-side-background-active
        );
        --action-side-color: var(--color-text-primary);

        background: var(--action-button-color);
        color: var(--color-text-primary);
      }

      &.is-selected:not(.is-inert):hover {
        background: var(--action-button-darken);
      }
    }

    .action-button-main {
      @include button-reset;

      display: flex;
      flex: 1;
      min-width: var(--ni-0);
      // The frame's corners, which the focus ring follows, but square beside the side strip.
      border-radius: inherit;
      color: inherit;
      text-align: start;

      &:has(+ .action-button-side) {
        border-start-end-radius: var(--border-radius-none);
        border-end-end-radius: var(--border-radius-none);
      }
    }

    &.is-blocked .action-button-main,
    &.is-inert .action-button-main {
      cursor: not-allowed;
    }

    .action-button-glyph {
      --pending-spinner-size: var(--icon-size-action);
      --pending-spinner-stroke: var(--icon-stroke-chrome);

      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: var(--action-button-glyph-width);
      height: var(--action-button-height);
    }

    :global(.action-button-icon) {
      @include control-glyph(var(--icon-size-action));
    }

    // Classic thickens a selected glyph.
    &.is-selected :global(.action-button-icon) {
      stroke-width: var(--icon-stroke-strip);
    }

    &[data-color='favorite'] :global(.action-button-icon) {
      width: var(--icon-size-action-star);
      height: var(--icon-size-action-star);
    }

    .action-button-text {
      display: flex;
      flex-direction: column;
      padding-block: var(--ni-10);
    }

    .action-button-label {
      font-family: var(--font-family-heading);
      font-size: var(--font-size-action-label);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-action-label);
      text-transform: uppercase;
    }

    // Classic drops the label's line height once the under-info line shows.
    .has-under-info .action-button-label {
      line-height: normal;
    }

    .action-button-under-info {
      font-size: var(--font-size-label);
      line-height: var(--line-height-text);
    }

    // One column, so each icon a button gains leaves the strip's width alone.
    // Clipping cuts focus rings and a boxless wrapper stops `inherit`, so properties carry the corners.
    .action-button-side {
      display: flex;
      flex-direction: column;

      > :global(:first-child) {
        --action-side-start-radius: var(--border-radius-l);
      }

      > :global(:last-child) {
        --action-side-end-radius: var(--border-radius-l);
      }
    }

    // As large as the button, since the bar alone is too thin to follow the corners.
    // Clicks pass through to the button and side icons it runs over.
    .action-button-bar {
      position: absolute;
      inset: var(--ni-0);
      display: grid;
      align-items: end;
      overflow: hidden;
      border-radius: inherit;
      pointer-events: none;
    }
  }
</style>

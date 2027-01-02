<script lang="ts">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import type { WatchedFigure } from '#lib/features/people/stores/usePersonCredits.ts';
  import { toFlooredPercentage } from '#lib/utils/formatting/number/toFlooredPercentage.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import { toWatchedItemCount } from '#lib/utils/formatting/number/toWatchedItemCount.ts';
  import { clampedShare } from '#lib/utils/number/clampedShare.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';

  const { figure }: { figure: WatchedFigure } = $props();

  const known = $derived(
    figure.kind === 'ready'
      ? { value: figure.watched, total: figure.total }
      : undefined,
  );
  const items = $derived.by(() => {
    if (known) {
      return toWatchedItemCount({ watched: known.value, total: known.total });
    }

    return figure.total === undefined
      ? undefined
      : m.text_person_watched_total({ count: toGroupedNumber(figure.total) });
  });
</script>

<div class="trakt-watched-box">
  <div
    class={[
      'watched-box',
      { 'has-watched': known !== undefined && known.value > 0 },
    ]}
    aria-busy={!known}
  >
    <span class="watched-box-glyph" aria-hidden="true">
      {#if known}
        <IconCheck class="watched-box-check" />
      {:else}
        <PendingSpinner />
      {/if}
    </span>
    <div>
      <p class="watched-box-label">
        {#if known}
          <span class="watched-box-percent">
            {toFlooredPercentage(known)}
          </span>
        {/if}
        {m.text_lists_watched()}
      </p>
      {#if items}
        <p class="watched-box-items">{items}</p>
      {/if}
    </div>
  </div>
  <!-- The box says the figure the bar draws. -->
  <div class="watched-box-bar" aria-hidden="true">
    {#if known}
      <div
        class="watched-box-fill"
        style="--watched-share: {clampedShare(known)}"
      >
      </div>
    {/if}
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-watched-box {
    .watched-box {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      height: var(--person-watched-box-height);
      border: var(--border-thickness-xxs) solid var(--color-action-watch);
      border-radius: var(--border-radius-l);
      background: var(--color-surface-raised);
      color: var(--color-link);

      &.has-watched {
        background: var(--color-action-watch);
        color: var(--color-text-primary);
      }
    }

    .watched-box-glyph {
      --pending-spinner-size: var(--icon-size-action);
      --pending-spinner-stroke: var(--icon-stroke-chrome);

      display: grid;
      flex: none;
      place-items: center;
      width: var(--action-button-glyph-width);
    }

    :global(.watched-box-check) {
      @include control-glyph(var(--icon-size-action));
    }

    .has-watched :global(.watched-box-check) {
      stroke-width: var(--icon-stroke-strip);
    }

    .watched-box-label {
      @include heavy-heading-font;

      display: flex;
      align-items: baseline;
      gap: var(--ni-5);
      font-size: var(--font-size-action-label);
      line-height: var(--line-height-heading);
      text-transform: uppercase;
    }

    .watched-box-percent {
      font-size: var(--font-size-stat);
      font-weight: inherit;
    }

    .watched-box-items {
      font-size: var(--font-size-label);
      line-height: var(--line-height-text);
    }

    .watched-box-bar {
      height: var(--ni-4);
      margin-block-start: var(--ni-4);
      overflow: hidden;
      border-radius: var(--border-radius-pill);
      background: var(--color-surface-menu);
    }

    .watched-box-fill {
      width: calc(var(--watched-share) * 100%);
      height: 100%;
      background: var(--color-progress-fill);
    }
  }
</style>

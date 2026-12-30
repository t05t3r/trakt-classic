<script lang="ts">
  import { createFlyoutRetention } from '$lib/components/menus/createFlyoutRetention.ts';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
  import { firstTabbable } from '$lib/utils/focus/firstTabbable.ts';
  import { tick, untrack } from 'svelte';
  import type { Attachment } from 'svelte/attachments';
  import OptionsGear from './_internal/OptionsGear.svelte';
  import { setOptionsPanel } from './_internal/optionsPanelContext.ts';
  import type { OptionsRowProps } from './OptionsRowProps.ts';

  const { foldAt, escapeScope, start, pinned, stats, options, end }:
    OptionsRowProps = $props();

  // Every caller passes a constant, so one query serves the row's whole life.
  // svelte-ignore state_referenced_locally
  const isFolded = useMedia(WELL_KNOWN_MEDIA_QUERY[foldAt]);

  const id = $props.id();
  const panelId = `${id}-panel`;
  const gearId = `${id}-gear`;

  let open = $state(false);
  let row: HTMLElement | undefined = $state();
  let reports: ReadonlyArray<() => boolean> = $state([]);

  const isChanged = $derived(reports.some((read) => read()));

  const toggle = async () => {
    open = !open;
    if (!open) return;

    await tick();
    const panel = document.getElementById(panelId);
    if (panel) firstTabbable(panel)?.focus();
  };

  // After a menu pick, the menu hands the focus back to its trigger first, so the gear
  // takes it a flush later; Escape and the direction press share the path.
  const close = async () => {
    if (!open) return;
    open = false;

    await tick();
    document.getElementById(gearId)?.focus();
  };

  const closeAfter = (apply: () => void) => {
    try {
      apply();
    } finally {
      void close();
    }
  };

  // Untracked, so a control's effect that reports does not rerun on the list it joins.
  const report = (read: () => boolean) => {
    untrack(() => (reports = [...reports, read]));
    return () =>
      untrack(() => (reports = reports.filter((entry) => entry !== read)));
  };

  const retention = createFlyoutRetention();

  // The gear and its panel leave with the start, so the row takes their focus and Tab goes on from it.
  $effect(() => {
    if (!start) retention.settle(row);
  });

  setOptionsPanel({
    close,
    closeAfter,
    report,
    isFolded: () => $isFolded,
  });

  const isPinnedInStart = $derived(pinned !== undefined && !$isFolded);
  const pinnedRowSide = $derived($isFolded ? pinned?.foldedSide : undefined);
  const hasStartBlock = $derived(start !== undefined || isPinnedInStart);

  // A focused element outside the scope, such as the navbar menu, handles its own Escape.
  const isFromOutside = (target: EventTarget | null) =>
    target instanceof Element &&
    target !== document.body &&
    !(escapeScope ?? row)?.contains(target);

  // An Escape with nothing focused targets the body, which no attachment on the row
  // hears; an open menu in the panel takes its own Escape and marks it handled.
  const closeOnEscape: Attachment = () =>
    GlobalEventBus.getInstance().register('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (isFromOutside(event.target)) return;

      void close();
    });
</script>

{#snippet pinnedInRow()}
  <div class="toolbar-pinned" data-side={pinnedRowSide}>
    {@render pinned?.control()}
  </div>
{/snippet}

<div
  class="trakt-options-row"
  class:has-start={hasStartBlock}
  class:is-folded={$isFolded}
  bind:this={row}
  {@attach retention.track}
  {@attach open && closeOnEscape}
>
  {#if pinnedRowSide === 'start'}
    {@render pinnedInRow()}
  {/if}
  <!-- Kept with no stats in it, as it holds the row's layout. -->
  <div class="row-stats">
    {@render stats?.()}
  </div>
  {#if start}
    <OptionsGear
      id={gearId}
      isFolded={$isFolded}
      {open}
      {panelId}
      ontoggle={toggle}
      changed={isChanged}
    />
  {/if}
  <!-- One block with and without a start, so a pinned control in it keeps the focus. -->
  {#if hasStartBlock}
    <div id={panelId} class="toolbar-panel" class:is-open={open}>
      <div class="toolbar-start">
        {@render start?.()}
        {#if isPinnedInStart}
          {@render pinned?.control()}
        {/if}
      </div>
      {#if start && options}
        <div class="toolbar-options">
          {@render options()}
        </div>
      {/if}
    </div>
  {/if}
  {#if end || pinnedRowSide === 'end'}
    <div class="toolbar-end">
      {#if pinnedRowSide === 'end'}
        {@render pinnedInRow()}
      {/if}
      {@render end?.()}
    </div>
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // Its caller sets `--options-row-gap`, `--options-panel-padding-top` and
  // `--options-dot-ring-color`, the colour of the surface under the row.
  .trakt-options-row {
    @include fallback-focus-target;

    // As tall as a start's dropdowns, so it keeps its height with no start or while loading.
    display: flex;
    column-gap: var(--options-row-gap);
    align-items: center;
    min-block-size: var(--toolbar-row-height);

    // Unfolded, the panel's controls lie in the row: the start, the stats,
    // then the options.
    .toolbar-panel,
    .toolbar-options {
      display: contents;
    }

    .toolbar-start {
      order: -1;
      display: flex;
      align-items: center;
      gap: var(--ni-15);
      margin-inline-end: auto;
    }

    .row-stats {
      display: flex;
      align-items: center;
      // With the row's gap, as far from what follows as the stats are apart.
      margin-inline-end: calc(
        var(--toolbar-stat-gap) - var(--options-row-gap)
      );
    }

    // Without a start, the stats and whatever follows them sit at the row's end.
    &:not(.has-start) .row-stats {
      margin-inline-start: auto;
    }

    // With nothing after the stats, a trailing gap would hold them off the row's end.
    .row-stats:last-child {
      margin-inline-end: var(--ni-0);
    }

    .toolbar-end {
      display: flex;
      align-items: center;
      gap: var(--options-row-gap);
    }

    // Only a folded row holds the pinned control itself.
    .toolbar-pinned {
      display: contents;

      // At the row's start it sets the row's height, 10 above and below it.
      &[data-side='start'] {
        display: flex;
        padding-block: var(--ni-10);
      }
    }

    // One row of the stats, the gear and the end; the gear opens the panel
    // under it, its controls stacked from the row's start.
    &.is-folded {
      flex-wrap: wrap;

      // As tall as the row with nothing in it, so the gear's line holds its height once the
      // panel wraps under it.
      .row-stats {
        flex: 1;
        min-width: var(--ni-0);
        min-block-size: var(--toolbar-row-height);
        margin-inline-end: var(--ni-0);
      }

      .toolbar-panel {
        order: 1;
        display: none;
        flex-basis: 100%;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--ni-10);
        padding-block: var(--options-panel-padding-top) var(--ni-11);

        &.is-open {
          display: flex;
        }
      }

      .toolbar-start,
      .toolbar-options {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--ni-10);
        margin-inline-end: var(--ni-0);
      }
    }
  }
</style>

<script lang="ts" generics="S">
  import { browser } from '$app/environment';
  import PendingSpinner from '$lib/components/feedback/PendingSpinner.svelte';
  import { createFlyoutRetention } from '$lib/components/menus/createFlyoutRetention.ts';
  import ContainerPage from '$lib/sections/layout/ContainerPage.svelte';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
  import { firstTabbable } from '$lib/utils/focus/firstTabbable.ts';
  import { tick, untrack } from 'svelte';
  import type { Attachment } from 'svelte/attachments';
  import OptionsGear from './_internal/OptionsGear.svelte';
  import { setOptionsPanel } from './_internal/optionsPanelContext.ts';
  import type { SubnavToolbarProps } from './SubnavToolbarProps.ts';

  const { host, start, pinned, figures, stats, options, end }:
    SubnavToolbarProps<S> = $props();

  // Plain, not state: each derivation holds against what the one before showed.
  let known: S | undefined;

  // A re-read clears the figures, so the last known ones stay until the new ones land.
  const shown = $derived.by(() => {
    if (figures !== undefined) known = figures;
    return known;
  });

  const isFolded = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);

  const id = $props.id();
  const panelId = `${id}-panel`;
  const gearId = `${id}-gear`;

  let open = $state(false);
  let section: HTMLElement | undefined = $state();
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

  // The gear and its panel leave with the start, so the toolbar takes their focus and Tab goes on from it.
  $effect(() => {
    if (!start) retention.settle(section);
  });

  const optionsPanel = setOptionsPanel({
    close,
    closeAfter,
    report,
    isFolded: () => $isFolded,
  });

  // The server knows no width, so it draws a pinned control in both places and the CSS shows one.
  const isPinnedInStart = $derived(
    pinned !== undefined && (!browser || !optionsPanel.isFolded()),
  );
  const pinnedRowSide = $derived(
    !browser || optionsPanel.isFolded() ? pinned?.phoneSide : undefined,
  );
  const hasStartBlock = $derived(start !== undefined || isPinnedInStart);

  // A focused element outside the scope, such as the navbar menu, handles its own Escape.
  const isFromOutside = (target: EventTarget | null) =>
    target instanceof Element &&
    target !== document.body &&
    !(host?.escapeScope ?? section)?.contains(target);

  // An Escape with nothing focused targets the body, which no attachment on the toolbar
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

<section
  class="trakt-subnav-toolbar"
  class:has-start={hasStartBlock}
  bind:this={section}
  {@attach retention.track}
  {@attach open && closeOnEscape}
>
  <ContainerPage>
    <div class="toolbar-row">
      {#if pinnedRowSide === 'start'}
        {@render pinnedInRow()}
      {/if}
      <!-- Kept while the figures load, as it holds the row's layout. -->
      <div class="toolbar-stats">
        {#if shown !== undefined}
          {@render stats?.(shown)}
        {/if}
        {#if host?.loading}
          <span class="toolbar-spinner"><PendingSpinner /></span>
        {/if}
      </div>
      {#if start}
        <OptionsGear
          id={gearId}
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
  </ContainerPage>
</section>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-subnav-toolbar {
    @include fallback-focus-target;

    padding-block: var(--toolbar-padding-block);
    background: var(--color-surface-recessed);

    // As tall as a start's dropdowns, so it keeps its height with no start or while loading.
    // A host may start it further in with `--subnav-row-start`, at a column of its page.
    .toolbar-row {
      display: flex;
      column-gap: var(--icon-button-gap);
      align-items: center;
      min-block-size: var(--toolbar-row-height);
      margin-inline-start: var(--subnav-row-start, var(--ni-0));
    }

    // Wider screens lay the panel's controls into the row: the start, the
    // stats, then the options.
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

    .toolbar-stats {
      @include toolbar-stats;

      position: relative;
      display: flex;
      align-items: center;
      // With the row's gap, as far from what follows as the stats are apart.
      margin-inline-end: calc(
        var(--toolbar-stat-gap) - var(--icon-button-gap)
      );
    }

    // Without a start, the stats and whatever follows them sit at the row's end.
    &:not(.has-start) .toolbar-stats {
      margin-inline-start: auto;
    }

    // With nothing after the stats, a trailing gap would hold them off the row's end.
    .toolbar-stats:last-child {
      margin-inline-end: var(--ni-0);
    }

    .toolbar-end {
      display: flex;
      align-items: center;
      gap: var(--icon-button-gap);
    }

    // Sized like the row's controls, since it stands in for no glyph of its own. Out of the row's
    // flow, so its coming and going moves nothing: before the stats, in the row's free space.
    .toolbar-spinner {
      @include control-spinner;

      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: 100%;
      display: flex;
      align-items: center;
      margin-inline-end: var(--toolbar-stat-gap);
    }

    // The phone row's copy, which only the server's markup holds on wider screens.
    .toolbar-pinned {
      display: none;
    }

    // One row of the stats, the gear and the end; the gear opens the panel
    // under it, its controls stacked from the row's start.
    @include for-mobile {
      padding-block: var(--ni-0);

      .toolbar-row {
        flex-wrap: wrap;
      }

      // As tall with no stats as with a line of them, so the gear's line holds its height once
      // the panel wraps under it.
      .toolbar-stats {
        box-sizing: border-box;
        flex: 1;
        flex-wrap: wrap;
        min-width: var(--ni-0);
        min-block-size: var(--ni-36);
        margin-inline-end: var(--ni-0);
        padding-block: var(--ni-8);
      }

      // The stats start the row here, so the spinner takes the end of their box, by the gear.
      .toolbar-spinner {
        inset-inline-end: var(--ni-0);
        margin-inline-end: var(--ni-0);
      }

      .toolbar-pinned {
        display: contents;

        // At the row's start it sets the row's height, 10 above and below it.
        &[data-side='start'] {
          display: flex;
          padding-block: var(--ni-10);
        }
      }

      .toolbar-panel {
        order: 1;
        display: none;
        flex-basis: 100%;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--ni-10);
        padding-block-end: var(--ni-11);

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

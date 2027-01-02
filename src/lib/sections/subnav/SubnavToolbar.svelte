<script lang="ts" generics="S">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import OptionsRow from './OptionsRow.svelte';
  import type { SubnavToolbarProps } from './SubnavToolbarProps.ts';

  const {
    foldAt = 'mobile',
    host,
    start,
    pinned,
    figures,
    stats,
    options,
    end,
  }: SubnavToolbarProps<S> = $props();

  // Plain, not state: each derivation holds against what the one before showed.
  let known: S | undefined;

  // A re-read clears the figures, so the last known ones stay until the new ones land.
  const shown = $derived.by(() => {
    if (figures !== undefined) known = figures;
    return known;
  });
</script>

{#snippet heldStats(isFolded: boolean)}
  <!-- Kept while the figures load, as it holds a phone row's height. -->
  <div class={['toolbar-stats', { 'is-folded': isFolded }]}>
    {#if shown !== undefined}
      {@render stats?.(shown)}
    {/if}
    {#if host?.loading}
      <span class="toolbar-spinner"><PendingSpinner /></span>
    {/if}
  </div>
{/snippet}

<section class="trakt-subnav-toolbar">
  <ContainerPage>
    <div class="toolbar-line">
      <OptionsRow
        {foldAt}
        escapeScope={host?.escapeScope}
        {start}
        {pinned}
        stats={heldStats}
        {options}
        {end}
      />
    </div>
  </ContainerPage>
</section>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-subnav-toolbar {
    --options-row-gap: var(--icon-button-gap);
    --options-panel-padding-top: var(--ni-10);
    --options-dot-ring-color: var(--color-surface-recessed);

    padding-block: var(--toolbar-padding-block);
    background: var(--color-surface-recessed);

    // The stats bring the padding here, above an open panel too.
    @include for-mobile {
      --options-panel-padding-top: var(--ni-0);

      padding-block: var(--ni-0);
    }

    // A host may start the row further in with `--subnav-row-start`, at a column of its page.
    .toolbar-line {
      margin-inline-start: var(--subnav-row-start, var(--ni-0));
    }

    .toolbar-stats {
      --count-stat-font-size: var(--font-size-subnav-stat);

      position: relative;
      display: flex;
      align-items: center;
      gap: var(--toolbar-stat-gap);

      // As tall with no stats as with a line of them.
      @include for-mobile {
        --count-stat-glyph-size: var(--icon-size-toolbar-stat);
        --count-stat-gap: var(--toolbar-stat-glyph-gap);

        box-sizing: border-box;
        min-block-size: var(--ni-36);
        padding-block: var(--ni-8);
      }

      // The stats start the row here, so the spinner takes the end of their box, by the gear.
      &.is-folded {
        flex: 1;
        flex-wrap: wrap;
        min-width: var(--ni-0);

        .toolbar-spinner {
          inset-inline-end: var(--ni-0);
          margin-inline-end: var(--ni-0);
        }
      }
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
  }
</style>
